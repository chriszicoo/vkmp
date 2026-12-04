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
  VIDEO CARDS
  -------------------
  featured:   Set to true on your flagship project to span full width at the top.
  categories: Used by the Work filter tabs ("combat-physics", "backend-data", "ui-economy").
  poster:     Optional thumbnail image (e.g. "combat-thumb.jpg").
  crop:       Set to true to crop out Roblox Studio toolbars from raw recordings.
*/
const VIDEOS = [
  {
    title: "Modular R6 Combat & Movement",
    featured: true,
    categories: ["combat-physics"],
    description: "State-machine R6 combat and movement framework featuring a 5-hit M1 combo, guard-breaking heavy slam, timed parry and posture system, and 4-directional i-frame dashes. Built with client-predicted VFX, hit-stop, custom HUD bars, and server-validated hitboxes.",
    tags: ["Luau", "State Machine", "Server Validation", "R6"],
    type: "file",
    src: "combat.mp4",
    poster: "combat-thumb.jpg",
    crop: true,
    codeFile: "CombatServer.server.luau",
    codeSummary: "Server-authoritative hitbox verification, timed parry window check, and posture break handling.",
    code: `--!strict
-- Server validates melee range, parry timing & posture damage.
local CombatConfig = require(script.Parent.CombatConfig)
local Remotes = require(script.Parent.Remotes)

local activeStates: { [Player]: { state: string, parryStart: number, posture: number } } = {}

function validateHit(attacker: Player, targetChar: Model, comboIndex: number)
	local root = attacker.Character and attacker.Character:FindFirstChild("HumanoidRootPart") :: BasePart?
	local targetRoot = targetChar:FindFirstChild("HumanoidRootPart") :: BasePart?
	if not root or not targetRoot then return end

	-- Anti-exploit spatial & facing dot-product check
	local offset = targetRoot.Position - root.Position
	if offset.Magnitude > CombatConfig.MaxReach then return end
	if root.CFrame.LookVector:Dot(offset.Unit) < 0.35 then return end

	local targetPlayer = game.Players:GetPlayerFromCharacter(targetChar)
	local targetState = targetPlayer and activeStates[targetPlayer]

	if targetState and (os.clock() - targetState.parryStart) <= CombatConfig.ParryWindow then
		Remotes.Parried:FireAllClients(attacker.Character, targetChar)
		return
	end

	local dmg = CombatConfig.ComboDamage[comboIndex] or 10
	local hum = targetChar:FindFirstChildOfClass("Humanoid")
	if hum then hum:TakeDamage(dmg) end
end`
  },
  {
    title: "Data-Driven Quest & Dialogue Framework",
    featured: false,
    categories: ["backend-data"],
    description: "Modular NPC dialogue and objective tracking framework built around reusable quest configs and event-driven progress listeners. Handles multi-stage objectives, automated payout validation, and atomic DataStore persistence across player sessions.",
    tags: ["Luau", "DataStores", "OOP", "NPC Framework"],
    type: "file",
    src: "quest.mp4",
    poster: "quest-thumb.jpg",
    crop: true,
    codeFile: "QuestService.server.luau",
    codeSummary: "Decoupled quest registry with server-side objective progression and DataStore serialization.",
    code: `--!strict
-- Modular quest state manager with session-cached DataStore persistence.
local DataStoreService = game:GetService("DataStoreService")
local QuestStore = DataStoreService:GetDataStore("PlayerQuests_v1")

export type QuestProgress = {
	questId: string,
	current: number,
	required: number,
	completed: boolean,
}

local QuestService = {}
local playerProfiles: { [Player]: { [string]: QuestProgress } } = {}

function QuestService.IncrementObjective(player: Player, questId: string, amount: number)
	local profile = playerProfiles[player]
	local entry = profile and profile[questId]
	if not entry or entry.completed then return end

	entry.current = math.clamp(entry.current + amount, 0, entry.required)
	if entry.current >= entry.required then
		entry.completed = true
		QuestService.GrantRewards(player, questId)
	end
end

function QuestService.SaveProfile(player: Player)
	local profile = playerProfiles[player]
	if not profile then return end
	pcall(function()
		QuestStore:SetAsync("u_" .. player.UserId, profile)
	end)
end

return QuestService`
  },
  {
    title: "Physics-Based Lockpicking Minigame",
    featured: false,
    categories: ["combat-physics", "ui-economy"],
    description: "Interactive 3D lockpicking minigame rendered via ViewportFrame with real-time cylinder tension physics, camera stress feedback, and tool durability checks. Enforces server-authoritative sweet-spot verification and pick breakage to prevent client exploits.",
    tags: ["ViewportFrame", "Server Validation", "Physics", "Luau"],
    type: "file",
    src: "lockpick.mp4",
    poster: "lockpick-thumb.jpg",
    crop: true,
    codeFile: "LockpickHandler.server.luau",
    codeSummary: "Server-side cylinder angle tolerance check, stress accumulation, and pick tool durability.",
    code: `--!strict
-- Server validates cylinder angle, tension stress & pick durability.
local Remotes = require(script.Parent.Remotes)

local SWEET_TOLERANCE = 6
local MAX_STRESS = 1.0
local sessions: { [Player]: { sweetAngle: number, stress: number } } = {}

Remotes.AttemptTurn.OnServerEvent:Connect(function(player, angle, dt)
	local state = sessions[player]
	if not state or typeof(angle) ~= "number" then return end

	local tool = player.Character and player.Character:FindFirstChild("Lockpick")
	if not tool then return end

	local delta = math.abs(angle - state.sweetAngle)
	if delta <= SWEET_TOLERANCE then
		sessions[player] = nil
		Remotes.Unlocked:FireClient(player, true)
	else
		state.stress += math.clamp(dt, 0, 0.2) * (delta / 45)
		if state.stress >= MAX_STRESS then
			tool:Destroy()
			sessions[player] = nil
			Remotes.PickBroken:FireClient(player)
		end
	end
end)`
  },
  {
    title: "Scalable Crop & Mutation Farming System",
    featured: false,
    categories: ["backend-data", "ui-economy"],
    description: "Procedural farming and economy system featuring uncapped weight-based scaling, giant size rolls, mutation multipliers, and full-surface planting across rotated dirt plots. Includes weight-separated hotbar/sell UIs, animated currency feedback, and full DataStore saving.",
    tags: ["DataStores", "Procedural RNG", "UI Architecture", "Luau"],
    type: "file",
    src: "farming.mp4",
    poster: "farming-thumb.jpg",
    crop: true,
    codeFile: "FarmingService.server.luau",
    codeSummary: "Weighted size tier generator, dynamic crop valuation, and serialized inventory persistence.",
    code: `--!strict
-- Procedural crop weight & size tier generator with server-side valuation.
local SIZE_TIERS = {
	{ name = "Standard", chance = 0.35, minScale = 0.9, maxScale = 1.2 },
	{ name = "Huge",     chance = 0.40, minScale = 1.4, maxScale = 2.1 },
	{ name = "Colossal", chance = 0.25, minScale = 2.4, maxScale = 3.8 },
}

local function rollCropStats(baseWeight: number, baseValue: number)
	local roll = math.random()
	local cumulative = 0
	local chosen = SIZE_TIERS[1]

	for _, tier in SIZE_TIERS do
		cumulative += tier.chance
		if roll <= cumulative then
			chosen = tier
			break
		end
	end

	local scale = chosen.minScale + math.random() * (chosen.maxScale - chosen.minScale)
	local weight = math.floor(baseWeight * (scale ^ 1.35) * 10) / 10
	local sellPrice = math.round(baseValue * (weight / baseWeight))

	return { tier = chosen.name, scale = scale, weight = weight, value = sellPrice }
end`
  }
];
