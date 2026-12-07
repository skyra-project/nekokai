import { SlashCommandBuilder } from '@discordjs/builders';
import { isNullish } from '@sapphire/utilities';
import { RegisterCommand } from '@skyra/http-framework';
import { applyLocalizedBuilder, type LocaleKey } from '@skyra/http-framework-i18n';
import { ApplicationIntegrationType, InteractionContextType } from 'discord-api-types/v10';
import { WeebCommand } from '#lib/structures/WeebCommand';

export function createCommand(options: createCommand.Options): typeof WeebCommand {
	const name = new URL(options.path).searchParams.get('name');
	if (isNullish(name)) throw new TypeError('The provided path lacks of a "name" querystring parameter.');

	// The name comes from the file at runtime, so these keys cannot be typed:
	const builder = applyLocalizedBuilder(
		new SlashCommandBuilder(),
		`commands/anime:${name}Name` as LocaleKey,
		`commands/anime:${name}Description` as LocaleKey
	)
		.setIntegrationTypes(ApplicationIntegrationType.GuildInstall, ApplicationIntegrationType.UserInstall)
		.setContexts(InteractionContextType.Guild, InteractionContextType.PrivateChannel);

	if (options.user) {
		builder.addUserOption((builder) =>
			applyLocalizedBuilder(builder, 'commands/anime:userOptionName', `commands/anime:${name}OptionDescription` as LocaleKey) //
				.setRequired(options.userRequired ?? false)
		);
	}

	const type = options.type ?? name;

	@RegisterCommand(builder)
	class UserAnimeCommand extends WeebCommand {
		public constructor(context: WeebCommand.LoaderContext) {
			super(context, { type });
		}
	}

	return UserAnimeCommand;
}

export namespace createCommand {
	export interface Options {
		path: string;
		type?: string;
		user?: boolean;
		userRequired?: boolean;
	}
}
