#!/bin/bash
cd "$(dirname "$0")" && cat ../myth-common/base.js ../myth-common/kit.js ../myth-common/crowd.js ../stage-common/stage.js scene.js > main.js
