import { AniListSearchTitleLanguage } from '@prisma/client';
import { Command, RegisterCommand, RegisterSubcommand, type InteractionArguments } from '@skyra/http-framework';
import { applyLocalizedBuilder, createSelectMenuChoiceName, getSupportedUserLanguageT } from '@skyra/http-framework-i18n';
import { ApplicationIntegrationType, InteractionContextType, MessageFlags } from 'discord-api-types/v10';

@RegisterCommand((builder) =>
	applyLocalizedBuilder(builder, 'commands/preferences:name', 'commands/preferences:description')
		.setIntegrationTypes(ApplicationIntegrationType.GuildInstall, ApplicationIntegrationType.UserInstall)
		.setContexts(InteractionContextType.Guild, InteractionContextType.BotDM, InteractionContextType.PrivateChannel)
)
export class UserCommand extends Command {
	@RegisterSubcommand((builder) => applyLocalizedBuilder(builder, 'commands/preferences:view'))
	public async view(interaction: Command.ChatInputInteraction) {
		const settings = await this.container.prisma.user.findUnique({ where: { id: BigInt(interaction.user.id) } });

		const t = getSupportedUserLanguageT(interaction);
		const titleLanguage = t(
			`commands/preferences:optionsTitleLanguageChoice${settings?.preferredAniListSearchTitleLanguage ?? AniListSearchTitleLanguage.Unset}`
		);

		const content = t('commands/preferences:responseView', { titleLanguage });
		return interaction.reply({ content, flags: MessageFlags.Ephemeral });
	}

	@RegisterSubcommand((builder) =>
		applyLocalizedBuilder(builder, 'commands/preferences:edit').addStringOption((builder) =>
			applyLocalizedBuilder(builder, 'commands/preferences:optionsTitleLanguage')
				.addChoices(
					createSelectMenuChoiceName('commands/preferences:optionsTitleLanguageChoiceEnglish', {
						value: AniListSearchTitleLanguage.English
					}),
					createSelectMenuChoiceName('commands/preferences:optionsTitleLanguageChoiceRomaji', { value: AniListSearchTitleLanguage.Romaji }),
					createSelectMenuChoiceName('commands/preferences:optionsTitleLanguageChoiceNative', { value: AniListSearchTitleLanguage.Native }),
					createSelectMenuChoiceName('commands/preferences:optionsTitleLanguageChoiceUnset', { value: AniListSearchTitleLanguage.Unset })
				)
				// NOTE: This would not be required, but since it's currently the only option, then it's fine.
				.setRequired(true)
		)
	)
	public async edit(interaction: Command.ChatInputInteraction, options: InteractionArguments<EditOptions>) {
		const id = BigInt(interaction.user.id);
		const preferredAniListSearchTitleLanguage = options['title-language'];

		await this.container.prisma.user.upsert({
			create: { id, preferredAniListSearchTitleLanguage },
			update: { preferredAniListSearchTitleLanguage },
			where: { id }
		});

		const t = getSupportedUserLanguageT(interaction);
		const content = t('commands/preferences:responseSuccess');
		return interaction.reply({ content, flags: MessageFlags.Ephemeral });
	}

	@RegisterSubcommand((builder) =>
		applyLocalizedBuilder(builder, 'commands/preferences:reset').addStringOption((builder) =>
			applyLocalizedBuilder(builder, 'commands/preferences:optionsResetKey')
				.addChoices(
					createSelectMenuChoiceName('commands/preferences:optionsResetKeyAll', { value: 'all' }),
					createSelectMenuChoiceName('commands/preferences:optionsTitleLanguageName', { value: 'title-language' })
				)
				.setRequired(true)
		)
	)
	public async reset(interaction: Command.ChatInputInteraction, options: InteractionArguments<ResetOptions>) {
		const id = BigInt(interaction.user.id);
		if (options.key === 'all') {
			await this.container.prisma.user.delete({ where: { id } });
		} else {
			await this.container.prisma.user.update({
				where: { id },
				data: {
					preferredAniListSearchTitleLanguage: options.key === 'title-language' ? AniListSearchTitleLanguage.Unset : undefined
				}
			});
		}

		const t = getSupportedUserLanguageT(interaction);
		const content = t('commands/preferences:responseSuccess');
		return interaction.reply({ content, flags: MessageFlags.Ephemeral });
	}
}

interface EditOptions {
	'title-language'?: AniListSearchTitleLanguage;
}

interface ResetOptions {
	key: 'all' | 'title-language';
}
