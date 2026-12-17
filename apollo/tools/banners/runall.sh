#!/bin/bash
n=$1; cd /tmp/claude-0/s/709840334991/scratchpad/ban
node fitblocks.js b/$n.json > b/$n.log1 2>&1 && node refine.js b/$n-fit.json > b/$n.log2 2>&1 && node finalize.js $n > b/$n.log3 2>&1 && echo "$n done" || echo "$n FAILED"
