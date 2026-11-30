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
    title: "Quest System",
    description: "A quest and dialogue system where a farmer NPC offers the player a job player has to collect his apples and get paid for it. Quest progress and the reward are saved through DataStores, so nothing resets between sessions",
    tags: ["Quest", "NPCs", "Datastores"],
    type: "file",
    src: "quest.mp4"
  },
  {
    title: "Lockpick System",
    description: "Interactive lockpicking minigame with ViewportFrame cylinder physics, tension stress feedback, tool requirement, and server-validated unlocking and pick breakage.",
    tags: ["Gameplay", "UI", "Server Validation"],
    type: "file",
    src: "lockpick.mp4"
  }
];
