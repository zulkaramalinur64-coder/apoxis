--[[
	MapBuilder — генератор локации "по прямой" (12 миров в одну линию)

	КАК ИСПОЛЬЗОВАТЬ:
	  Вариант 1 (рекомендуется): Roblox Studio -> View -> Command Bar,
	    вставить ВЕСЬ этот файл и нажать Enter. Карта построится прямо
	    в Workspace (папка "Map") и сохранится вместе с плейсом.
	  Вариант 2: положить как Script в ServerScriptService —
	    карта будет строиться при каждом запуске игры.

	Запустить ещё раз = старая карта удалится и построится заново.
	Всё, что можно менять, — в таблицах CONFIG и THEMES ниже.
]]

local CollectionService = game:GetService("CollectionService")

local CONFIG = {
	Origin      = Vector3.new(0, 0, 0), -- где начинается спавн-остров
	ZoneLength  = 100,  -- длина одного мира (по X, вдоль дороги)
	ZoneWidth   = 120,  -- ширина мира (по Z)
	Gap         = 10,   -- расстояние между островами (там мост)
	Tile        = 10,   -- размер "вокселя" земли
	PathWidth   = 14,   -- ширина дороги
	CliffDepth  = 45,   -- глубина скал под островом
	DecorCount  = 28,   -- сколько декора на мир
	Seed        = 2026, -- поменяй, чтобы получить другую расстановку
}

local C = Color3.fromRGB

-- 12 миров, как на твоей башне. ground = 2 цвета земли (смешиваются),
-- decor = что разбросать, landmark = главная большая постройка мира.
local THEMES = {
	{ name = "TOY",       level = 1,   ground = {C(255,214,64),  C(255,186,40)},  cliff = C(150,110,210), path = C(240,150,70),  accent = C(255,80,80),   leaves = C(90,200,80),   decor = {"toyblock","toyblock","tree","ball"},     landmark = "castle" },
	{ name = "MEME",      level = 5,   ground = {C(120,130,235), C(95,105,215)},  cliff = C(70,60,150),   path = C(240,150,70),  accent = C(255,220,60),  leaves = C(90,200,80),   decor = {"building","emoji","lamp"},               landmark = "emoji" },
	{ name = "BRAINROT",  level = 10,  ground = {C(255,160,210), C(250,125,190)}, cliff = C(170,90,150),  path = C(240,150,70),  accent = C(255,60,90),   leaves = C(60,190,90),   decor = {"palm","strawberry","sakura"},            landmark = "strawberry" },
	{ name = "MATRIX",    level = 20,  ground = {C(25,35,25),    C(12,22,12)},    cliff = C(20,20,20),    path = C(40,90,40),    accent = C(0,255,90),    leaves = C(0,255,90),    decor = {"server","code","code"},                  landmark = "chip" },
	{ name = "DINO",      level = 30,  ground = {C(85,175,60),   C(60,140,45)},   cliff = C(110,75,50),   path = C(240,150,70),  accent = C(255,110,20),  leaves = C(40,150,50),   decor = {"palm","tree","rock","lava"},             landmark = "volcano" },
	{ name = "ANIME",     level = 45,  ground = {C(255,180,215), C(245,150,195)}, cliff = C(150,90,130),  path = C(240,150,70),  accent = C(220,30,40),   leaves = C(255,150,200), decor = {"sakura","sakura","lantern","rock"},      landmark = "torii" },
	{ name = "HERO",      level = 60,  ground = {C(55,75,145),   C(40,55,120)},   cliff = C(35,40,80),    path = C(200,200,210), accent = C(60,140,255),  leaves = C(90,200,80),   decor = {"building","building","lamp"},           landmark = "tower" },
	{ name = "HORROR",    level = 80,  ground = {C(65,45,85),    C(45,30,65)},    cliff = C(30,20,40),    path = C(120,90,70),   accent = C(255,120,0),   leaves = C(60,40,60),    decor = {"deadtree","pumpkin","grave"},            landmark = "pumpkin" },
	{ name = "GAMING",    level = 100, ground = {C(125,55,205),  C(100,40,180)},  cliff = C(60,25,110),   path = C(240,150,70),  accent = C(0,230,255),   leaves = C(90,200,80),   decor = {"arcade","neoncube","lamp"},              landmark = "arcade" },
	{ name = "MYTHOLOGY", level = 125, ground = {C(240,240,248), C(220,225,240)}, cliff = C(190,180,160), path = C(230,200,120), accent = C(255,200,40),  leaves = C(90,200,80),   decor = {"column","cloud","column"},               landmark = "temple" },
	{ name = "MOVIE",     level = 150, ground = {C(160,25,35),   C(130,15,25)},   cliff = C(60,10,15),    path = C(230,190,60),  accent = C(255,215,60),  leaves = C(90,200,80),   decor = {"spotlight","reel","lamp"},               landmark = "screen" },
	{ name = "ERROR 404", level = 200, ground = {C(25,12,35),    C(10,5,20)},     cliff = C(15,5,25),     path = C(80,0,120),    accent = C(255,0,220),   leaves = C(0,255,255),   decor = {"glitch","glitch","neoncube"},           landmark = "portal" },
}

local SPAWN_THEME = { name = "SPAWN", level = 0, ground = {C(110,200,70), C(85,175,55)}, cliff = C(110,80,55), path = C(240,150,70), accent = C(255,255,255), leaves = C(60,170,60), decor = {"tree","tree","rock"}, landmark = "houses" }

---------------------------------------------------------------------
-- helpers
---------------------------------------------------------------------
local M = Enum.Material
local rng = Random.new(CONFIG.Seed)

local function part(parent, size, cf, color, material, props)
	local p = Instance.new("Part")
	p.Anchored = true
	p.Size = size
	p.CFrame = typeof(cf) == "Vector3" and CFrame.new(cf) or cf
	p.Color = color
	p.Material = material or M.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	if props then
		for k, v in pairs(props) do p[k] = v end
	end
	p.Parent = parent
	return p
end

local function ball(parent, d, pos, color, material)
	return part(parent, Vector3.new(d, d, d), pos, color, material, { Shape = Enum.PartType.Ball })
end

-- вертикальный цилиндр (у Roblox цилиндр лежит по оси X, поворачиваем)
local function cyl(parent, d, h, pos, color, material)
	return part(parent, Vector3.new(h, d, d), CFrame.new(pos) * CFrame.Angles(0, 0, math.rad(90)), color, material, { Shape = Enum.PartType.Cylinder })
end

local function light(p, color, range)
	local l = Instance.new("PointLight")
	l.Color = color
	l.Range = range or 14
	l.Brightness = 2
	l.Parent = p
end

local function model(parent, name)
	local m = Instance.new("Model")
	m.Name = name
	m.Parent = parent
	return m
end

local function rcolor()
	local list = { C(255,70,70), C(60,140,255), C(70,210,90), C(255,210,50), C(190,90,255), C(255,140,40) }
	return list[rng:NextInteger(1, #list)]
end

---------------------------------------------------------------------
-- мелкий декор: function(model, pos(на земле), theme)
---------------------------------------------------------------------
local DECOR = {}

function DECOR.tree(m, p, t)
	local h = rng:NextInteger(6, 10)
	part(m, Vector3.new(2, h, 2), p + Vector3.new(0, h / 2, 0), C(110, 75, 45), M.Wood)
	part(m, Vector3.new(9, 6, 9), p + Vector3.new(0, h + 2, 0), t.leaves, M.Grass)
	part(m, Vector3.new(5, 4, 5), p + Vector3.new(0, h + 6, 0), t.leaves, M.Grass)
end

function DECOR.sakura(m, p, t)
	local h = rng:NextInteger(7, 11)
	part(m, Vector3.new(2, h, 2), p + Vector3.new(0, h / 2, 0), C(90, 55, 45), M.Wood)
	part(m, Vector3.new(12, 5, 12), p + Vector3.new(0, h + 1, 0), t.leaves, M.SmoothPlastic)
	part(m, Vector3.new(8, 4, 8), p + Vector3.new(0, h + 5, 0), t.leaves:Lerp(Color3.new(1, 1, 1), 0.25), M.SmoothPlastic)
end

function DECOR.palm(m, p, t)
	local h = rng:NextInteger(12, 18)
	part(m, Vector3.new(1.6, h, 1.6), p + Vector3.new(0, h / 2, 0), C(150, 105, 60), M.Wood)
	local top = p + Vector3.new(0, h, 0)
	part(m, Vector3.new(12, 1, 3), top, t.leaves, M.Grass)
	part(m, Vector3.new(3, 1, 12), top, t.leaves, M.Grass)
	part(m, Vector3.new(3, 2, 3), top + Vector3.new(0, 0.5, 0), t.leaves:Lerp(Color3.new(0, 0, 0), 0.2), M.Grass)
end

function DECOR.deadtree(m, p, t)
	local h = rng:NextInteger(9, 14)
	local col = C(45, 30, 40)
	part(m, Vector3.new(2, h, 2), p + Vector3.new(0, h / 2, 0), col, M.Wood)
	part(m, Vector3.new(6, 1, 1), CFrame.new(p + Vector3.new(2, h * 0.7, 0)) * CFrame.Angles(0, 0, math.rad(30)), col, M.Wood)
	part(m, Vector3.new(1, 1, 5), CFrame.new(p + Vector3.new(0, h * 0.85, -2)) * CFrame.Angles(math.rad(-30), 0, 0), col, M.Wood)
end

function DECOR.toyblock(m, p, t)
	local y = 0
	for _ = 1, rng:NextInteger(1, 3) do
		local s = rng:NextInteger(3, 6)
		part(m, Vector3.new(s, s, s), CFrame.new(p + Vector3.new(0, y + s / 2, 0)) * CFrame.Angles(0, math.rad(rng:NextInteger(0, 45)), 0), rcolor())
		y += s
	end
end

function DECOR.ball(m, p, t)
	local d = rng:NextInteger(3, 6)
	ball(m, d, p + Vector3.new(0, d / 2, 0), rcolor())
end

function DECOR.building(m, p, t)
	local w, h = rng:NextInteger(8, 12), rng:NextInteger(16, 34)
	local body = t.ground[2]:Lerp(Color3.new(0, 0, 0), 0.35)
	part(m, Vector3.new(w, h, w), p + Vector3.new(0, h / 2, 0), body, M.Concrete)
	for y = 4, h - 3, 4 do
		part(m, Vector3.new(w + 0.2, 1.2, w - 2), p + Vector3.new(0, y, 0), C(255, 230, 120), M.Neon)
		part(m, Vector3.new(w - 2, 1.2, w + 0.2), p + Vector3.new(0, y, 0), C(255, 230, 120), M.Neon)
	end
end

function DECOR.emoji(m, p, t)
	local d = rng:NextInteger(5, 8)
	local c = p + Vector3.new(0, d / 2, 0)
	ball(m, d, c, C(255, 215, 40))
	part(m, Vector3.new(0.6, d * 0.2, d * 0.12), c + Vector3.new(-d * 0.47, d * 0.12, d * 0.18), C(30, 30, 30))
	part(m, Vector3.new(0.6, d * 0.2, d * 0.12), c + Vector3.new(-d * 0.47, d * 0.12, -d * 0.18), C(30, 30, 30))
	part(m, Vector3.new(0.6, d * 0.1, d * 0.45), c + Vector3.new(-d * 0.45, -d * 0.18, 0), C(30, 30, 30))
end

function DECOR.lamp(m, p, t)
	part(m, Vector3.new(1, 9, 1), p + Vector3.new(0, 4.5, 0), C(50, 50, 60), M.Metal)
	light(part(m, Vector3.new(2, 2, 2), p + Vector3.new(0, 10, 0), t.accent, M.Neon), t.accent, 16)
end

function DECOR.strawberry(m, p, t)
	local d = rng:NextInteger(4, 7)
	ball(m, d, p + Vector3.new(0, d / 2, 0), C(235, 40, 60))
	part(m, Vector3.new(d * 0.7, 1, d * 0.7), p + Vector3.new(0, d, 0), C(60, 180, 60), M.Grass)
end

function DECOR.server(m, p, t)
	local h = rng:NextInteger(10, 16)
	part(m, Vector3.new(5, h, 5), p + Vector3.new(0, h / 2, 0), C(20, 20, 25), M.Metal)
	for y = 2, h - 1, 2 do
		part(m, Vector3.new(5.2, 0.4, 3), p + Vector3.new(0, y, 0), t.accent, M.Neon)
	end
end

function DECOR.code(m, p, t)
	local h = rng:NextInteger(8, 20)
	part(m, Vector3.new(0.6, h, 0.6), p + Vector3.new(0, h / 2 + rng:NextInteger(0, 10), 0), t.accent, M.Neon, { CanCollide = false, Transparency = 0.2 })
end

function DECOR.rock(m, p, t)
	local s = rng:NextInteger(3, 7)
	part(m, Vector3.new(s, s * 0.7, s), CFrame.new(p + Vector3.new(0, s * 0.3, 0)) * CFrame.Angles(0, math.rad(rng:NextInteger(0, 90)), math.rad(rng:NextInteger(-10, 10))), C(120, 120, 125), M.Slate)
end

function DECOR.lava(m, p, t)
	part(m, Vector3.new(rng:NextInteger(6, 12), 0.4, rng:NextInteger(6, 12)), p + Vector3.new(0, 0.2, 0), C(255, 100, 20), M.Neon, { CanCollide = false })
end

function DECOR.lantern(m, p, t)
	part(m, Vector3.new(1, 6, 1), p + Vector3.new(0, 3, 0), C(60, 40, 40), M.Wood)
	light(part(m, Vector3.new(2.5, 3, 2.5), p + Vector3.new(0, 7, 0), C(255, 90, 50), M.Neon), C(255, 120, 60), 14)
end

function DECOR.pumpkin(m, p, t)
	local d = rng:NextInteger(3, 6)
	ball(m, d, p + Vector3.new(0, d / 2, 0), C(255, 120, 0))
	part(m, Vector3.new(0.8, 1.5, 0.8), p + Vector3.new(0, d + 0.5, 0), C(60, 120, 40))
end

function DECOR.grave(m, p, t)
	part(m, Vector3.new(1, 4, 3), CFrame.new(p + Vector3.new(0, 2, 0)) * CFrame.Angles(0, 0, math.rad(rng:NextInteger(-12, 12))), C(110, 110, 120), M.Slate)
end

function DECOR.arcade(m, p, t)
	local base = part(m, Vector3.new(4, 8, 4), p + Vector3.new(0, 4, 0), rcolor())
	part(m, Vector3.new(0.3, 3, 3), base.Position + Vector3.new(-2, 1.5, 0), t.accent, M.Neon)
end

function DECOR.neoncube(m, p, t)
	local s = rng:NextInteger(2, 4)
	part(m, Vector3.new(s, s, s), CFrame.new(p + Vector3.new(0, rng:NextInteger(5, 14), 0)) * CFrame.Angles(math.rad(45), math.rad(45), 0), t.accent, M.Neon, { CanCollide = false })
end

function DECOR.column(m, p, t)
	local h = rng:NextInteger(10, 16)
	part(m, Vector3.new(4, 1, 4), p + Vector3.new(0, 0.5, 0), C(235, 230, 215), M.Marble)
	cyl(m, 2.6, h, p + Vector3.new(0, h / 2 + 1, 0), C(245, 242, 230), M.Marble)
	part(m, Vector3.new(4, 1, 4), p + Vector3.new(0, h + 1.5, 0), C(235, 230, 215), M.Marble)
end

function DECOR.cloud(m, p, t)
	local c = p + Vector3.new(0, rng:NextInteger(14, 24), 0)
	for i = -1, 1 do
		ball(m, 6 + (i == 0 and 2 or 0), c + Vector3.new(i * 4, 0, 0), C(255, 255, 255)).CanCollide = false
	end
end

function DECOR.spotlight(m, p, t)
	part(m, Vector3.new(1, 7, 1), p + Vector3.new(0, 3.5, 0), C(40, 40, 40), M.Metal)
	local head = part(m, Vector3.new(3, 3, 3), CFrame.new(p + Vector3.new(0, 8, 0)) * CFrame.Angles(0, 0, math.rad(25)), C(30, 30, 30), M.Metal)
	light(part(m, Vector3.new(0.4, 2.2, 2.2), head.CFrame * CFrame.new(-1.7, 0, 0), C(255, 240, 180), M.Neon), C(255, 240, 180), 20)
end

function DECOR.reel(m, p, t)
	part(m, Vector3.new(1, 6, 6), CFrame.new(p + Vector3.new(0, 3, 0)) * CFrame.Angles(0, math.rad(rng:NextInteger(0, 180)), 0), C(30, 30, 35), M.Metal, { Shape = Enum.PartType.Cylinder })
end

function DECOR.glitch(m, p, t)
	local s = rng:NextInteger(2, 6)
	local col = rng:NextNumber() < 0.5 and C(255, 0, 220) or C(0, 240, 255)
	part(m, Vector3.new(s, s, s), CFrame.new(p + Vector3.new(0, rng:NextInteger(1, 20), 0)) * CFrame.Angles(0, math.rad(rng:NextInteger(0, 90)), 0), col, M.Neon, { CanCollide = false })
end

---------------------------------------------------------------------
-- главные постройки мира: function(model, center(на земле), theme)
---------------------------------------------------------------------
local LANDMARK = {}

function LANDMARK.houses(m, c, t)
	for i = -1, 1 do
		local p = c + Vector3.new(i * 22, 0, 0)
		part(m, Vector3.new(14, 9, 12), p + Vector3.new(0, 4.5, 0), C(235, 220, 190), M.WoodPlanks)
		part(m, Vector3.new(15, 3, 13), p + Vector3.new(0, 10.5, 0), C(170, 60, 50), M.Slate)
		part(m, Vector3.new(0.3, 5, 3), p + Vector3.new(0, 2.5, -6.1), C(110, 70, 40), M.Wood)
	end
end

function LANDMARK.castle(m, c, t)
	part(m, Vector3.new(26, 14, 26), c + Vector3.new(0, 7, 0), C(255, 220, 60))
	for _, o in ipairs({ Vector3.new(-13, 0, -13), Vector3.new(13, 0, -13), Vector3.new(-13, 0, 13), Vector3.new(13, 0, 13) }) do
		cyl(m, 7, 22, c + o + Vector3.new(0, 11, 0), C(255, 200, 40))
		part(m, Vector3.new(7, 4, 7), c + o + Vector3.new(0, 24, 0), C(230, 50, 60))
	end
	part(m, Vector3.new(10, 10, 10), c + Vector3.new(0, 19, 0), C(80, 160, 255))
end

function LANDMARK.emoji(m, c, t)
	local d = 24
	local o = c + Vector3.new(0, d / 2, 0)
	ball(m, d, o, C(255, 215, 40))
	part(m, Vector3.new(2, 5, 3), o + Vector3.new(-d * 0.45, 3, 4), C(30, 30, 30))
	part(m, Vector3.new(2, 5, 3), o + Vector3.new(-d * 0.45, 3, -4), C(30, 30, 30))
	part(m, Vector3.new(2, 2.5, 12), o + Vector3.new(-d * 0.43, -4, 0), C(30, 30, 30))
	ball(m, 4, o + Vector3.new(-d * 0.4, 0, 8), C(80, 180, 255)) -- слеза :D
end

function LANDMARK.strawberry(m, c, t)
	ball(m, 24, c + Vector3.new(0, 12, 0), C(235, 40, 70))
	part(m, Vector3.new(16, 3, 16), c + Vector3.new(0, 24, 0), C(60, 180, 60), M.Grass)
	part(m, Vector3.new(2, 4, 2), c + Vector3.new(0, 27, 0), C(60, 150, 50), M.Grass)
	part(m, Vector3.new(1, 7, 5), c + Vector3.new(-11, 3.5, 0), C(120, 70, 40), M.Wood) -- дверь
	for _ = 1, 10 do
		local a = rng:NextNumber(0, math.pi * 2)
		part(m, Vector3.new(1, 1, 1), c + Vector3.new(math.cos(a) * 11.7, rng:NextInteger(6, 18), math.sin(a) * 11.7), C(255, 240, 120))
	end
end

function LANDMARK.chip(m, c, t)
	local core = part(m, Vector3.new(26, 3, 26), c + Vector3.new(0, 14, 0), C(15, 15, 15), M.Metal)
	part(m, Vector3.new(27, 1, 27), core.Position, t.accent, M.Neon)
	part(m, Vector3.new(12, 1, 12), core.Position + Vector3.new(0, 2, 0), t.accent, M.Neon)
	light(core, t.accent, 40)
	for _, o in ipairs({ Vector3.new(-10, 0, -10), Vector3.new(10, 0, -10), Vector3.new(-10, 0, 10), Vector3.new(10, 0, 10) }) do
		part(m, Vector3.new(3, 12.5, 3), c + o + Vector3.new(0, 6.25, 0), C(30, 30, 30), M.Metal)
	end
end

function LANDMARK.volcano(m, c, t)
	local rock = C(70, 50, 45)
	for i = 0, 5 do
		local s = 34 - i * 5
		part(m, Vector3.new(s, 5, s), c + Vector3.new(0, i * 5 + 2.5, 0), rock:Lerp(C(40, 30, 30), i / 6), M.Basalt)
	end
	light(part(m, Vector3.new(6, 1, 6), c + Vector3.new(0, 30.2, 0), C(255, 90, 0), M.Neon), C(255, 110, 20), 40)
	part(m, Vector3.new(2, 28, 3), CFrame.new(c + Vector3.new(-9, 14, 0)) * CFrame.Angles(0, 0, math.rad(-20)), C(255, 90, 0), M.Neon, { CanCollide = false })
	part(m, Vector3.new(3, 28, 2), CFrame.new(c + Vector3.new(0, 14, -9)) * CFrame.Angles(math.rad(20), 0, 0), C(255, 120, 0), M.Neon, { CanCollide = false })
end

function LANDMARK.torii(m, c, t)
	local red = C(215, 30, 40)
	part(m, Vector3.new(3, 22, 3), c + Vector3.new(0, 11, -10), red)
	part(m, Vector3.new(3, 22, 3), c + Vector3.new(0, 11, 10), red)
	part(m, Vector3.new(4, 2.5, 32), c + Vector3.new(0, 23, 0), C(30, 25, 30))
	part(m, Vector3.new(3, 1.5, 26), c + Vector3.new(0, 18, 0), red)
	-- пагода сзади
	for i = 0, 2 do
		local s = 20 - i * 5
		part(m, Vector3.new(s, 6, s), c + Vector3.new(22, i * 8 + 3, 0), C(240, 225, 200))
		part(m, Vector3.new(s + 6, 1.5, s + 6), c + Vector3.new(22, i * 8 + 6.75, 0), red)
	end
end

function LANDMARK.tower(m, c, t)
	part(m, Vector3.new(18, 60, 18), c + Vector3.new(0, 30, 0), C(30, 40, 70), M.Glass, { Reflectance = 0.2 })
	for y = 5, 55, 5 do
		part(m, Vector3.new(18.4, 1, 18.4), c + Vector3.new(0, y, 0), t.accent, M.Neon)
	end
	part(m, Vector3.new(1, 14, 1), c + Vector3.new(0, 67, 0), C(200, 200, 210), M.Metal)
	light(part(m, Vector3.new(2, 2, 2), c + Vector3.new(0, 74, 0), C(255, 50, 50), M.Neon), C(255, 50, 50), 30)
end

function LANDMARK.pumpkin(m, c, t)
	local o = c + Vector3.new(0, 11, 0)
	part(m, Vector3.new(26, 20, 26), o, C(255, 120, 0), M.SmoothPlastic, { Shape = Enum.PartType.Ball })
	part(m, Vector3.new(2.5, 6, 2.5), o + Vector3.new(0, 12, 0), C(60, 110, 40), M.Wood)
	local glow = C(255, 230, 60)
	part(m, Vector3.new(1, 4, 4), o + Vector3.new(-12.6, 3, 5), glow, M.Neon)
	part(m, Vector3.new(1, 4, 4), o + Vector3.new(-12.6, 3, -5), glow, M.Neon)
	light(part(m, Vector3.new(1, 3, 12), o + Vector3.new(-12.5, -4, 0), glow, M.Neon), glow, 30)
end

function LANDMARK.arcade(m, c, t)
	part(m, Vector3.new(14, 30, 16), c + Vector3.new(0, 15, 0), C(60, 30, 140))
	light(part(m, Vector3.new(1, 11, 12), c + Vector3.new(-7.2, 19, 0), t.accent, M.Neon), t.accent, 35)
	part(m, Vector3.new(6, 2, 14), c + Vector3.new(-9, 11, 0), C(40, 20, 90))
	ball(m, 1.6, c + Vector3.new(-10, 12.6, -3), C(255, 50, 50))
	ball(m, 1.6, c + Vector3.new(-10, 12.6, 3), C(50, 200, 255))
	part(m, Vector3.new(14.4, 3, 16.4), c + Vector3.new(0, 28, 0), C(255, 40, 200), M.Neon)
end

function LANDMARK.temple(m, c, t)
	local marble = C(245, 242, 232)
	part(m, Vector3.new(34, 3, 24), c + Vector3.new(0, 1.5, 0), marble, M.Marble)
	for x = -14, 14, 7 do
		for _, z in ipairs({ -9, 9 }) do
			cyl(m, 2.8, 16, c + Vector3.new(x, 11, z), marble, M.Marble)
		end
	end
	part(m, Vector3.new(36, 3, 26), c + Vector3.new(0, 20.5, 0), marble, M.Marble)
	part(m, Vector3.new(30, 3, 20), c + Vector3.new(0, 23.5, 0), t.accent, M.Foil)
end

function LANDMARK.screen(m, c, t)
	part(m, Vector3.new(2, 24, 40), c + Vector3.new(0, 16, 0), C(20, 20, 20), M.Metal)
	light(part(m, Vector3.new(0.3, 20, 36), c + Vector3.new(-1.1, 16, 0), C(230, 235, 255), M.Neon), C(230, 235, 255), 40)
	part(m, Vector3.new(2, 4, 2), c + Vector3.new(0, 2, -15), C(40, 40, 40), M.Metal)
	part(m, Vector3.new(2, 4, 2), c + Vector3.new(0, 2, 15), C(40, 40, 40), M.Metal)
	part(m, Vector3.new(3, 30, 3), c + Vector3.new(0, 15, -22), C(180, 20, 30), M.Fabric) -- шторы
	part(m, Vector3.new(3, 30, 3), c + Vector3.new(0, 15, 22), C(180, 20, 30), M.Fabric)
	-- попкорн
	part(m, Vector3.new(6, 8, 6), c + Vector3.new(-12, 4, 10), C(230, 40, 40))
	ball(m, 6, c + Vector3.new(-12, 9, 10), C(255, 245, 200))
end

function LANDMARK.portal(m, c, t)
	local o = c + Vector3.new(0, 18, 0)
	part(m, Vector3.new(0.5, 26, 26), o, C(0, 0, 0), M.Neon, { Shape = Enum.PartType.Cylinder, CanCollide = false })
	for i = 0, 23 do
		local a = i / 24 * math.pi * 2
		local col = (i % 2 == 0) and C(255, 0, 220) or C(0, 240, 255)
		part(m, Vector3.new(3, 3, 3), CFrame.new(o + Vector3.new(0, math.sin(a) * 15, math.cos(a) * 15)) * CFrame.Angles(a, 0, 0), col, M.Neon)
	end
	light(part(m, Vector3.new(2, 2, 2), o, C(255, 0, 220), M.Neon, { Transparency = 1, CanCollide = false }), C(255, 0, 220), 50)
end

---------------------------------------------------------------------
-- постройка одного острова
---------------------------------------------------------------------
local L, W, T = CONFIG.ZoneLength, CONFIG.ZoneWidth, CONFIG.Tile
local HALF_PATH = CONFIG.PathWidth / 2

local function buildFence(m, from, to, gapZ)
	-- забор от from до to (по прямой), пропуская дорогу если gapZ = true
	local dir = to - from
	local len = dir.Magnitude
	local unit = dir.Unit
	local postCol, railCol = C(150, 100, 60), C(190, 135, 80)
	local d = 0
	while d <= len do
		local p = from + unit * d
		if not (gapZ and math.abs(p.Z) < HALF_PATH + 1) then
			part(m, Vector3.new(1, 4, 1), p + Vector3.new(0, 2, 0), postCol, M.Wood)
		end
		d += 8
	end
	-- перила кусками, чтобы оставить проход
	local segs = {}
	if gapZ then
		segs = { { from, Vector3.new(from.X, from.Y, -HALF_PATH - 1) }, { Vector3.new(from.X, from.Y, HALF_PATH + 1), to } }
	else
		segs = { { from, to } }
	end
	for _, s in ipairs(segs) do
		local a, b = s[1], s[2]
		local mid = (a + b) / 2
		local l = (b - a).Magnitude
		if l > 0.5 then
			part(m, Vector3.new(0.6, 0.6, l), CFrame.lookAt(mid + Vector3.new(0, 3, 0), b + Vector3.new(0, 3, 0)), railCol, M.Wood)
		end
	end
end

local function buildGate(parent, x, theme, index)
	local g = model(parent, string.format("Gate_%02d", index))
	g:SetAttribute("RequiredLevel", theme.level)
	g:SetAttribute("ZoneName", theme.name)
	CollectionService:AddTag(g, "ZoneGate")

	local pz = HALF_PATH + 2
	local stone = C(60, 60, 75)
	part(g, Vector3.new(4, 18, 4), Vector3.new(x, 9, -pz), stone, M.Slate)
	part(g, Vector3.new(4, 18, 4), Vector3.new(x, 9, pz), stone, M.Slate)
	part(g, Vector3.new(4.4, 1, 4.4), Vector3.new(x, 18.5, -pz), theme.accent, M.Neon)
	part(g, Vector3.new(4.4, 1, 4.4), Vector3.new(x, 18.5, pz), theme.accent, M.Neon)
	local beam = part(g, Vector3.new(3, 5, pz * 2 + 6), Vector3.new(x, 20, 0), C(25, 25, 40), M.Metal)

	-- вывеска с обеих сторон: "01 TOY" / "LV 1"
	for _, face in ipairs({ Enum.NormalId.Left, Enum.NormalId.Right }) do
		local sg = Instance.new("SurfaceGui")
		sg.Face = face
		sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
		sg.PixelsPerStud = 40
		sg.Parent = beam
		local txt = Instance.new("TextLabel")
		txt.Size = UDim2.fromScale(1, 1)
		txt.BackgroundTransparency = 1
		txt.Font = Enum.Font.FredokaOne
		txt.TextScaled = true
		txt.TextColor3 = Color3.new(1, 1, 1)
		txt.TextStrokeTransparency = 0
		txt.Text = string.format("%02d %s   •   LV %d", index, theme.name, theme.level)
		txt.Parent = sg
	end

	-- барьер на дороге (виден, пока уровень мал)
	local barrier = part(g, Vector3.new(1, 17, pz * 2 - 4), Vector3.new(x, 8.5, 0), theme.accent, M.ForceField, { Transparency = 0.4, Name = "Barrier" })
	barrier:SetAttribute("Blocker", true)
	barrier:SetAttribute("VisibleBlocker", true)

	-- невидимые стены по бокам, чтобы нельзя было обойти ворота по траве
	local sideW = W / 2 - pz
	for _, sgn in ipairs({ -1, 1 }) do
		local wall = part(g, Vector3.new(1, 60, sideW), Vector3.new(x, 30, sgn * (pz + sideW / 2)), C(0, 0, 0), M.SmoothPlastic, { Transparency = 1, Name = "SideWall" })
		wall:SetAttribute("Blocker", true)
	end

	-- замок над барьером
	local bb = Instance.new("BillboardGui")
	bb.Name = "LockLabel"
	bb.Size = UDim2.fromScale(10, 3)
	bb.StudsOffset = Vector3.new(0, 2, 0)
	bb.AlwaysOnTop = false
	bb.MaxDistance = 120
	bb.Adornee = barrier
	bb.Parent = barrier
	local lt = Instance.new("TextLabel")
	lt.Size = UDim2.fromScale(1, 1)
	lt.BackgroundTransparency = 1
	lt.Font = Enum.Font.FredokaOne
	lt.TextScaled = true
	lt.TextColor3 = Color3.new(1, 1, 1)
	lt.TextStrokeTransparency = 0
	lt.Text = "🔒 НУЖЕН LV " .. theme.level
	lt.Parent = bb
end

local function buildZone(parent, index, theme, startX, isLast)
	local zone = model(parent, index == 0 and "00_SPAWN" or string.format("%02d_%s", index, theme.name))
	zone:SetAttribute("RequiredLevel", theme.level)
	local ground = model(zone, "Ground")
	local decor = model(zone, "Decor")

	local nx, nz = math.floor(L / T), math.floor(W / T)
	local heights = {}

	-- воксельная земля
	for ix = 0, nx - 1 do
		heights[ix] = {}
		for iz = 0, nz - 1 do
			local cx = startX + ix * T + T / 2
			local cz = -W / 2 + iz * T + T / 2
			local onPath = math.abs(cz) - T / 2 < HALF_PATH
			local h = onPath and 0 or (rng:NextNumber() < 0.35 and 1 or 0)
			heights[ix][iz] = h
			local col = theme.ground[1]:Lerp(theme.ground[2], rng:NextNumber())
			part(ground, Vector3.new(T, 6, T), Vector3.new(cx, h - 3, cz), col, theme.name == "MATRIX" and M.Metal or M.Grass)

			-- скалы по краям острова
			local edge = ix == 0 or ix == nx - 1 or iz == 0 or iz == nz - 1
			if edge then
				local depth = rng:NextInteger(math.floor(CONFIG.CliffDepth * 0.5), CONFIG.CliffDepth)
				part(ground, Vector3.new(T, depth, T), Vector3.new(cx, -6 - depth / 2, cz), theme.cliff:Lerp(Color3.new(0, 0, 0), rng:NextNumber() * 0.25), M.Rock)
			end
		end
	end
	-- сплошное "дно" внутри, чтобы снизу не было дыр
	part(ground, Vector3.new(L - T, CONFIG.CliffDepth * 0.5, W - T), Vector3.new(startX + L / 2, -6 - CONFIG.CliffDepth * 0.25, 0), theme.cliff, M.Rock)

	-- дорога ровно по центру, по прямой
	part(ground, Vector3.new(L, 0.4, CONFIG.PathWidth), Vector3.new(startX + L / 2, 0.2, 0), theme.path, M.Pebble, { Name = "Path" })
	part(ground, Vector3.new(L, 0.5, 0.6), Vector3.new(startX + L / 2, 0.25, -HALF_PATH), theme.accent, M.Neon)
	part(ground, Vector3.new(L, 0.5, 0.6), Vector3.new(startX + L / 2, 0.25, HALF_PATH), theme.accent, M.Neon)

	local function groundY(x, z)
		local ix = math.clamp(math.floor((x - startX) / T), 0, nx - 1)
		local iz = math.clamp(math.floor((z + W / 2) / T), 0, nz - 1)
		return heights[ix][iz]
	end

	-- главная постройка (справа от дороги, по центру мира)
	local lmPos = Vector3.new(startX + L / 2, 0, W / 4 + 4)
	lmPos = Vector3.new(lmPos.X, groundY(lmPos.X, lmPos.Z), lmPos.Z)
	local lm = model(zone, "Landmark")
	LANDMARK[theme.landmark](lm, lmPos, theme)

	-- декор, не на дороге и не на главной постройке
	local placed, tries = 0, 0
	while placed < CONFIG.DecorCount and tries < CONFIG.DecorCount * 10 do
		tries += 1
		local x = startX + rng:NextNumber(6, L - 6)
		local z = rng:NextNumber(-W / 2 + 6, W / 2 - 6)
		local farFromPath = math.abs(z) > HALF_PATH + 5
		local farFromLandmark = (Vector2.new(x, z) - Vector2.new(lmPos.X, lmPos.Z)).Magnitude > 26
		local farFromGate = (x - startX) > 8
		if farFromPath and farFromLandmark and farFromGate then
			local kind = theme.decor[rng:NextInteger(1, #theme.decor)]
			DECOR[kind](decor, Vector3.new(x, groundY(x, z), z), theme)
			placed += 1
		end
	end

	-- заборы: по бокам целиком, на торцах с проходом для дороги
	local fence = model(zone, "Fence")
	local y0 = 1
	local x0, x1 = startX + 1, startX + L - 1
	local z0, z1 = -W / 2 + 1, W / 2 - 1
	buildFence(fence, Vector3.new(x0, y0, z0), Vector3.new(x1, y0, z0), false)
	buildFence(fence, Vector3.new(x0, y0, z1), Vector3.new(x1, y0, z1), false)
	buildFence(fence, Vector3.new(x0, y0, z0), Vector3.new(x0, y0, z1), index > 0)
	buildFence(fence, Vector3.new(x1, y0, z0), Vector3.new(x1, y0, z1), not isLast)

	-- мост к следующему острову
	if not isLast then
		local bx = startX + L + CONFIG.Gap / 2
		local bridge = model(zone, "Bridge")
		part(bridge, Vector3.new(CONFIG.Gap + 2, 1, CONFIG.PathWidth), Vector3.new(bx, -0.3, 0), C(150, 100, 60), M.WoodPlanks)
		part(bridge, Vector3.new(CONFIG.Gap + 2, 0.6, 0.6), Vector3.new(bx, 3, -HALF_PATH), C(190, 135, 80), M.Wood)
		part(bridge, Vector3.new(CONFIG.Gap + 2, 0.6, 0.6), Vector3.new(bx, 3, HALF_PATH), C(190, 135, 80), M.Wood)
	end

	-- точка телепорта в начало мира (пригодится для кнопок "TP")
	local tp = part(zone, Vector3.new(4, 1, 4), Vector3.new(startX + 6, 0.5, 0), theme.accent, M.Neon, { Name = "TeleportPoint", Transparency = 1, CanCollide = false })
	tp:SetAttribute("Zone", index)

	return zone
end

---------------------------------------------------------------------
-- сборка всей карты
---------------------------------------------------------------------
local old = workspace:FindFirstChild("Map")
if old then old:Destroy() end

local map = Instance.new("Folder")
map.Name = "Map"
map.Parent = workspace

local zonesFolder = Instance.new("Folder")
zonesFolder.Name = "Zones"
zonesFolder.Parent = map
local gatesFolder = Instance.new("Folder")
gatesFolder.Name = "Gates"
gatesFolder.Parent = map

local step = L + CONFIG.Gap
local ox = CONFIG.Origin.X

-- 0 = спавн, дальше 12 миров строго по прямой вдоль оси X
buildZone(zonesFolder, 0, SPAWN_THEME, ox, false)
for i, theme in ipairs(THEMES) do
	local startX = ox + i * step
	buildZone(zonesFolder, i, theme, startX, i == #THEMES)
	buildGate(gatesFolder, startX, theme, i)
end

-- точка спавна в центре спавн-острова
local spawn = Instance.new("SpawnLocation")
spawn.Name = "MainSpawn"
spawn.Anchored = true
spawn.Size = Vector3.new(12, 1, 12)
spawn.Position = Vector3.new(ox + L / 2, 0.5, -W / 4)
spawn.Color = C(255, 255, 255)
spawn.Material = M.SmoothPlastic
spawn.Duration = 0
spawn.Parent = map

-- если всё строили от Origin=0, сдвигаем карту целиком
if CONFIG.Origin.Y ~= 0 or CONFIG.Origin.Z ~= 0 then
	for _, d in ipairs(map:GetDescendants()) do
		if d:IsA("BasePart") then
			d.CFrame = d.CFrame + Vector3.new(0, CONFIG.Origin.Y, CONFIG.Origin.Z)
		end
	end
end

print(string.format("[MapBuilder] Готово: %d миров по прямой, длина карты ~%d studs", #THEMES, (#THEMES + 1) * step))
