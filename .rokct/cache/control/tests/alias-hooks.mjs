/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// Test-only resolve hook: maps the host's "@/app/services/control/base" to a stub,
// and other "@/..." imports to this SDK's templates, so a template runs under node --test.
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const templates = path.resolve(here, "../templates");

export async function resolve(specifier, context, next) {
  if (specifier === "@/app/services/control/base") {
    return { url: pathToFileURL(path.join(here, "stubs/control-base.ts")).href, shortCircuit: true };
  }
  if (specifier.startsWith("@/")) {
    return next(pathToFileURL(path.join(templates, specifier.slice(2) + ".ts")).href, context);
  }
  return next(specifier, context);
}
