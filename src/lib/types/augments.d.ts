// Loads the bot's own copy, so the `declare module '@sapphire/pieces'` augmentations attach to it:
import type {} from '@sapphire/pieces';
import type { IntegerString } from '@skyra/env-utilities';

declare module '@skyra/env-utilities' {
	interface Env {
		CLIENT_VERSION: string;

		HTTP_ADDRESS: string;
		HTTP_PORT: IntegerString;

		REGISTRY_GUILD_ID: string;

		WEEB_SH_TOKEN: string;
	}
}
