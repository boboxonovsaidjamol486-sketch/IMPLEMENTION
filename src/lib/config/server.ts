import "server-only";
import { ConfigError, validateServerConfig, type ServerConfig } from "./validate";

let cached: ServerConfig | undefined;

/** Validated server configuration. Throws ConfigError (variable names only) when invalid. */
export function getServerConfig(): ServerConfig {
  if (cached) return cached;
  const result = validateServerConfig(process.env);
  if (!result.ok) throw new ConfigError(result.errors);
  cached = result.value;
  return cached;
}
