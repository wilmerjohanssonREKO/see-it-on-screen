import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hasFileSharingConsent, isOwnedPrivatePath } from "./private-files";

describe("Delning av CV och profilbild kräver godkänd integritetspolicy", () => {
  it("tillåter delning när policyn är godkänd", () => {
    assert.equal(hasFileSharingConsent({ consent_at: "2026-12-02T08:00:00Z" }), true);
  });
  it("blockerar delning utan policygodkännande även om gamla samtycken finns", () => {
    const legacyConsents = {
      consent_at: null,
      cv_consent_at: "2026-01-01T08:00:00Z",
      avatar_consent_at: "2026-01-01T08:00:00Z",
    };
    assert.equal(hasFileSharingConsent(legacyConsents), false);
  });
});

describe("Privata filer tillhör profilens ägare", () => {
  const owner = "11111111-1111-4111-8111-111111111111";
  it("tillåter ägarens CV och bild", () => {
    assert.equal(isOwnedPrivatePath(`${owner}/123-cv.pdf`, owner), true);
    assert.equal(isOwnedPrivatePath(`${owner}/123-avatar.png`, owner), true);
  });
  it("blockerar en annan vikaries filer", () => {
    assert.equal(isOwnedPrivatePath("22222222-2222-4222-8222-222222222222/cv.pdf", owner), false);
  });
  it("blockerar sökvägar som lämnar ägarens mapp", () => {
    for (const path of [`${owner}/../cv.pdf`, `${owner}/..`, `${owner}/`, `${owner}/nested/cv.pdf`, `${owner}/..\\cv.pdf`]) {
      assert.equal(isOwnedPrivatePath(path, owner), false);
    }
  });
});