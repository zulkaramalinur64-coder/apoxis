#!/bin/bash
cd "$(dirname "$0")" && cat ../myth-common/base.js ../myth-common/kit.js ../myth-common/crowd.js s0.js env_part.js gym_part.js s1.js aura_part.js > main.js
