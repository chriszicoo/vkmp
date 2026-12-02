/*
  COMMISSION STATUS
  -------------------
  status: "open"    -> green pulsing dot
          "limited" -> amber pulsing dot
          "closed"  -> red static dot
  text:   The label shown in the sidebar badge
*/
const COMMISSION_STATUS = {
  status: "open",
  text: "Open for commissions"
};

const VIDEOS = [
  {
    title: "Combat System",
    description: "Modular R6 combat and movement system featuring a 5-hit M1 combo, guard-breaking heavy slam, timed parry and posture mechanics, directional hit reactions, and 4-directional dashes with i-frames. Built with server-validated hitboxes, hit-stop, dynamic VFX, and a custom HUD.",
    tags: ["Combat", "Movement", "Server Validation"],
    type: "file",
    src: "combat.mp4"
  },
  {
    title: "Quest System",
    description: "A quest and dialogue system where a farmer NPC gives the player a job to collect apples for a payout. Quest progress and rewards are saved through DataStores so nothing resets between sessions.",
    tags: ["Quest", "NPCs", "Datastores"],
    type: "file",
    src: "quest.mp4"
  },
  {
    title: "Lockpick System",
    description: "Interactive lockpicking minigame with ViewportFrame cylinder physics, tension stress feedback, tool requirements, and server-validated unlocking and pick breakage.",
    tags: ["Gameplay", "UI", "Server Validation"],
    type: "file",
    src: "lockpick.mp4"
  },
  {
    title: "Farming system inspired by gag",
    description: "A GAG-style farming system with uncapped weight-based scaling, giant rolls, differential fruit-over-plant growth, and full-surface planting across rotated dirt patches. Includes a fixed-slot hotbar and sell UI separating crops by exact weight and mutation, animated money popups, and full DataStore saving.",
    tags: ["Gameplay", "UI", "Datastores"],
    type: "file",
    src: "farming.mp4"
  }
];