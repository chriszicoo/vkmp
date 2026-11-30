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

/*
  HOW TO ADD A VIDEO
  -------------------
  Copy one of the objects below, paste it into the VIDEOS array,
  and edit the fields. Save the file and refresh the page.

  type: "youtube" -> src is the YouTube video ID (the part after v= in the URL)

  type: "medal"   -> src is a Medal.tv EMBED link, not the regular
                      clip link you get from "Copy Link". To turn a normal
                      Medal link into an embed link, change "clips" to
                      singular "clip" in the URL and drop anything after
                      the clip ID (like ?invite=...).
                        Regular: https://medal.tv/games/roblox/clips/AbC123?invite=xyz
                        Embed:   https://medal.tv/games/roblox/clip/AbC123

  type: "file"    -> src is a path to a video file you've uploaded next to
                      this site, e.g. "videos/inventory-demo.mp4"

  Leave "tags" as a short list of systems shown in the video.
*/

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