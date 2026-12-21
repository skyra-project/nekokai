import { Command, RegisterCommand } from '@skyra/http-framework';
import { applyLocalizedBuilder } from '@skyra/http-framework-i18n';
import { ApplicationIntegrationType, InteractionContextType } from 'discord-api-types/v10';
import { anilistMangaGet, anilistMangaSearch, handleAniListResult } from '#lib/anilist';
import { AnimeCommand } from '#lib/structures/AnimeCommand';

@RegisterCommand((builder) =>
	applyLocalizedBuilder(builder, 'commands/anilist-manga:name', 'commands/anilist-manga:description')
		.setIntegrationTypes(ApplicationIntegrationType.GuildInstall, ApplicationIntegrationType.UserInstall)
		.setContexts(InteractionContextType.Guild, InteractionContextType.BotDM, InteractionContextType.PrivateChannel)
		.addIntegerOption((option) => applyLocalizedBuilder(option, 'commands/anilist-manga:optionsManga').setRequired(true).setAutocomplete(true))
		.addBooleanOption((option) => applyLocalizedBuilder(option, 'commands/anilist:optionsHideDescription'))
		.addBooleanOption((option) => applyLocalizedBuilder(option, 'commands/anilist:optionsHide'))
)
export class UserCommand extends AnimeCommand<'manga'> {
	public override async chatInputRun(interaction: Command.ChatInputInteraction, options: AnimeCommand.Arguments<'manga'>) {
		const response = handleAniListResult({
			interaction,
			result: await anilistMangaGet(options.manga),
			kind: 'manga',
			hideDescription: options['hide-description'],
			hide: options.hide
		});

		return interaction.reply(response);
	}

	protected override autocompleteFetch(options: AnimeCommand.AutocompleteArguments<'manga'>) {
		return anilistMangaSearch(options.manga);
	}
}
