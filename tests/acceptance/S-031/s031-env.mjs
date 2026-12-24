// S-031 is built over S-028 and S-030, so its proof stands on theirs: S031_DESK ("right", or a fault's name) brings both
// right desks with it. Loaded before their libraries, which read these settings as they load. Check author. Not a test file.
if (process.env.S031_DESK) { process.env.S028_DESK ||= 'right'; process.env.S030_DESK ||= 'right'; }
