import test from "node:test";
import assert from "node:assert/strict";
import { translate } from "../public/i18n.js";

test("translates fixed, patterned and joined strings; leaves official text", () => {
  assert.equal(translate(" Sources "), " මූලාශ්‍ර ");
  assert.equal(
    translate("18 programmes · 12 institutions"),
    "පාඨමාලා 18 · ආයතන 12",
  );
  assert.equal(
    translate("Engineering Technology (ET)"),
    "ඉංජිනේරු තාක්ෂණවේදය (ET)",
  );
  assert.equal(translate("Continue to grades →"), "ශ්‍රේණි වෙත යන්න →");
  assert.equal(
    translate("Not met · One A/L sitting"),
    "සපුරා නැත · එකම A/L විභාග වාරයක්",
  );
  assert.equal(
    translate("2025/26 · Subject match · Subjects met"),
    "2025/26 · විෂය ගැළපේ · විෂයයන් සපුරා ඇත",
  );
  assert.equal(translate("University of Ruhuna"), "University of Ruhuna");
  assert.equal(translate("1.6004"), "1.6004");
});
