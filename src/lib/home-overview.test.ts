import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fitsAvailability, schoolOverview, stockholmNow, substituteOverview, type HomeAssignment } from "./home-overview";

const now = "2026-12-09 08:00:00";
const job = (id: string, changes: Partial<HomeAssignment> = {}): HomeAssignment => ({
  id, subject: "Matematik", assignment_date: "2026-12-10", start_time: "09:00:00",
  end_time: "12:00:00", status: "open", completed: false, ...changes,
});

describe("personlig startsida", () => {
  it("visar kommande tilldelningar närmast först och inte gamla pass", () => {
    const rows = [job("later", { assigned_to_me: true, assignment_date: "2026-12-11" }), job("past", { assigned_to_me: true, assignment_date: "2026-12-08" }), job("next", { assigned_to_me: true })];
    assert.deepEqual(substituteOverview(rows, [], null, now).assigned.map(a => a.id), ["next", "later"]);
  });
  it("skiljer intresse från tilldelning och bortvalda ansökningar", () => {
    const rows = [job("pending", { application_status: "pending" }), job("rejected", { application_status: "rejected" }), job("selected", { assigned_to_me: true, application_status: "selected" })];
    assert.deepEqual(substituteOverview(rows, [], null, now).applications.map(a => a.id), ["pending"]);
  });
  it("prioriterar tillgänglighet och ämnen utan att filtrera bort övriga pass", () => {
    const rows = [job("other", { subject: "Engelska", start_time: "07:00:00" }), job("subject", { start_time: "07:00:00" }), job("fits", { subject: "Engelska" }), job("both")];
    assert.deepEqual(substituteOverview(rows, ["Matematik"], "Tor 08:00–16:00", now).recommended.map(a => a.id), ["both", "fits", "subject", "other"]);
  });
  it("räknar bara pass helt inom tillgänglighet och inte helger", () => {
    assert.equal(fitsAvailability(job("fits"), "Tor 09:00–12:00"), true);
    assert.equal(fitsAvailability(job("outside"), "Tor 10:00–12:00"), false);
    assert.equal(fitsAvailability(job("weekend", { assignment_date: "2026-12-12" }), "Tor 09:00–12:00"), false);
  });
  it("rekommenderar inte pass som överlappar en bokning", () => {
    const rows = [job("booked", { assigned_to_me: true, status: "filled" }), job("overlap"), job("after", { start_time: "12:00:00", end_time: "13:00:00" })];
    assert.deepEqual(substituteOverview(rows, [], null, now).recommended.map(a => a.id), ["after"]);
  });
  it("visar skolans kommande pass och uppmärksammar sökande", () => {
    const rows = [job("later", { assignment_date: "2026-12-11" }), job("past", { assignment_date: "2026-12-08", applicant_count: 4 }), job("next", { applicant_count: 2 }), job("expired", { status: "expired" })];
    const overview = schoolOverview(rows, now);
    assert.deepEqual(overview.upcoming.map(a => a.id), ["next", "later"]);
    assert.deepEqual(overview.needsSelection.map(a => a.id), ["next"]);
  });
  it("använder Stockholmstid även vid sommartid", () => {
    assert.equal(stockholmNow(new Date("2026-12-09T07:00:00Z")), now);
    assert.equal(stockholmNow(new Date("2026-07-09T07:00:00Z")), "2026-07-09 09:00:00");
  });
});