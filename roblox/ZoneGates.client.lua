--[[
	ZoneGates (LocalScript) -> положить в StarterPlayer > StarterPlayerScripts

	Открывает ворота миров для ЭТОГО игрока, если его уровень
	(leaderstats.Level) >= RequiredLevel ворот. У других игроков
	ворота остаются закрытыми, пока они сами не прокачаются.
]]

local Players = game:GetService("Players")
local CollectionService = game:GetService("CollectionService")

local player = Players.LocalPlayer
local LEVEL_NAME = "Level" -- поменяй, если у тебя статистика называется иначе

local function getLevel()
	local ls = player:FindFirstChild("leaderstats")
	local lv = ls and ls:FindFirstChild(LEVEL_NAME)
	return lv and lv.Value or 1
end

local function setGate(gate, open)
	for _, d in ipairs(gate:GetDescendants()) do
		if d:IsA("BasePart") and d:GetAttribute("Blocker") then
			d.CanCollide = not open
			if d:GetAttribute("VisibleBlocker") then
				d.Transparency = open and 1 or 0.4
			end
		elseif d:IsA("BillboardGui") and d.Name == "LockLabel" then
			d.Enabled = not open
		end
	end
end

local function refresh()
	local level = getLevel()
	for _, gate in ipairs(CollectionService:GetTagged("ZoneGate")) do
		setGate(gate, level >= (gate:GetAttribute("RequiredLevel") or 1))
	end
end

CollectionService:GetInstanceAddedSignal("ZoneGate"):Connect(refresh)

local ls = player:WaitForChild("leaderstats")
local lv = ls:WaitForChild(LEVEL_NAME)
lv.Changed:Connect(refresh)
refresh()
