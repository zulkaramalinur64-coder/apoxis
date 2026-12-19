--[[
	Leaderstats (Script) -> ServerScriptService
	Нужен ТОЛЬКО если у тебя ещё нет своей системы уровней.
	Создаёт leaderstats.Level = 1 каждому игроку.
	Если у тебя уже есть уровни — этот скрипт не нужен, просто
	проверь, что значение называется "Level" (или поменяй LEVEL_NAME
	в ZoneGates.client.lua).
]]

local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(player)
	if player:FindFirstChild("leaderstats") then return end
	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	local level = Instance.new("IntValue")
	level.Name = "Level"
	level.Value = 1
	level.Parent = ls
	ls.Parent = player
end)
