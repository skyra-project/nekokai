import { EmbedBuilder } from '@discordjs/builders';
import { parseURL } from '@sapphire/utilities';
import { Command, RegisterCommand, type InteractionArguments } from '@skyra/http-framework';
import { applyLocalizedBuilder, createSelectMenuChoiceName, getSupportedLanguageT } from '@skyra/http-framework-i18n';
import { ApplicationIntegrationType, InteractionContextType } from 'discord-api-types/v10';
import { BrandingColors } from '#lib/common/constants';

@RegisterCommand((builder) =>
	applyLocalizedBuilder(builder, 'commands/waifu:name', 'commands/waifu:description')
		.setIntegrationTypes(ApplicationIntegrationType.GuildInstall, ApplicationIntegrationType.UserInstall)
		.setContexts(InteractionContextType.Guild, InteractionContextType.BotDM, InteractionContextType.PrivateChannel)
		.addStringOption((builder) =>
			applyLocalizedBuilder(builder, 'commands/waifu:optionsRange').addChoices(
				createSelectMenuChoiceName('commands/waifu:keyAll', { value: 'all' }),
				createSelectMenuChoiceName('commands/waifu:keyMediumQuality', { value: 'medium' }),
				createSelectMenuChoiceName('commands/waifu:keyHighQuality', { value: 'high' }),
				createSelectMenuChoiceName('commands/waifu:keyLowQuality', { value: 'low' })
			)
		)
)
export class UserCommand extends Command {
	/** Potential sizes for the generated faces */
	private readonly SIZES = Object.freeze({
		/** `𝜓 = 0.8` for images `#0 – 50_000` (medium quality/medium diversity). */
		medium: { min: 0, max: 50_000 },
		/** `𝜓 = 0.6` for images `#50_000 – 75_000` (high quality, low diversity). */
		high: { min: 50_000, max: 75_000 },
		/** `𝜓 = 1.1` for images `#75_000 – 100_000` (low quality, high diversity) for a mix of good & interesting faces. */
		low: { min: 75_000, max: 100_000 },
		/** For images `#0 – 100_000` */
		all: { min: 0, max: 100_000 }
	});

	private readonly IMAGE_EXTENSION = /\.(bmp|jpe?g|png|gif|webp)$/i;

	public override chatInputRun(interaction: Command.ChatInputInteraction, options: InteractionArguments<Options>) {
		const range = this.SIZES[options.range ?? 'all'];
		const id = Math.floor(Math.random() * (range.max - range.min) + range.min);
		const url = `https://thiswaifudoesnotexist.net/example-${id}.jpg`;

		const embed = new EmbedBuilder()
			.setTitle('→')
			.setURL(url)
			.setColor(BrandingColors.Primary)
			.setImage(this.getImageUrl(url))
			.setFooter({ text: getSupportedLanguageT(interaction)('commands/waifu:footer') })
			.setTimestamp()
			.toJSON();

		return interaction.reply({ embeds: [embed] });
	}

	/**
	 * Parses an URL and checks if the extension is valid.
	 * @param url The url to check
	 */
	private getImageUrl(url: string): string {
		const parsed = parseURL(url);
		return parsed && this.IMAGE_EXTENSION.test(parsed.pathname) ? parsed.href : 'https://i.imgur.com/vKUeMoH.png';
	}
}

interface Options {
	range?: 'low' | 'medium' | 'high' | 'all';
}
