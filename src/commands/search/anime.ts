import { Command, RegisterCommand } from '@skyra/http-framework';
import { applyLocalizedBuilder } from '@skyra/http-framework-i18n';
import { ApplicationIntegrationType, InteractionContextType } from 'discord-api-types/v10';
import { anilistAnimeGet, anilistAnimeSearch, handleAniListResult } from '#lib/anilist';
import { AnimeCommand } from '#lib/structures/AnimeCommand';

@RegisterCommand((builder) =>
	applyLocalizedBuilder(builder, 'commands/anilist-anime:name', 'commands/anilist-anime:description')
		.setIntegrationTypes(ApplicationIntegrationType.GuildInstall, ApplicationIntegrationType.UserInstall)
		.setContexts(InteractionContextType.Guild, InteractionContextType.BotDM, InteractionContextType.PrivateChannel)
		.addIntegerOption((option) => applyLocalizedBuilder(option, 'commands/anilist-anime:optionsAnime').setRequired(true).setAutocomplete(true))
		.addBooleanOption((option) => applyLocalizedBuilder(option, 'commands/anilist:optionsHideDescription'))
		.addBooleanOption((option) => applyLocalizedBuilder(option, 'commands/anilist:optionsHide'))
)
export class UserCommand extends AnimeCommand<'anime'> {
	public override async chatInputRun(interaction: Command.ChatInputInteraction, options: AnimeCommand.Arguments<'anime'>) {
		const response = handleAniListResult({
			interaction,
			result: await anilistAnimeGet(options.anime),
			kind: 'anime',
			hideDescription: options['hide-description'],
			hide: options.hide
		});

		return interaction.reply(response);
	}

	protected override autocompleteFetch(options: AnimeCommand.AutocompleteArguments<'anime'>) {
		return anilistAnimeSearch(options.anime);
	}
}
