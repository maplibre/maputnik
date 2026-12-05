import { describe, expect, it } from "vitest";
import { extract } from "i18next-cli";
import config from "../../i18next.config";

describe("translations", () => {
  it("has a translated entry for every key used in the code, in every locale", async () => {
    const results = await extract(config);
    const missing = results.flatMap(result =>
      Object.entries(result.newTranslations)
        .filter(([, value]) => value === config.extract.defaultValue)
        .map(([key]) => `${result.locale}: ${key}`)
    );
    expect(missing).toEqual([]);
  });
});
