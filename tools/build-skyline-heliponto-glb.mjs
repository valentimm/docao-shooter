import path from 'path';
import { fileURLToPath } from 'url';
import { MeshCollector } from './skyline-heliponto-glb-builder.mjs';
import { buildWestArea } from './skyline-heliponto-area-west.mjs';
import { buildCenterArea } from './skyline-heliponto-area-center.mjs';
import { buildEastArea } from './skyline-heliponto-area-east.mjs';
import { buildUndergroundArea } from './skyline-heliponto-area-underground.mjs';
import { buildEnvironment } from './skyline-heliponto-env.mjs';
import { buildV1DetailGLB } from './skyline-heliponto-v1-detail.mjs';
import { PLANTA_DATA } from '../assets/maps/skyline-heliponto/skyline-heliponto-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../assets/maps/skyline-heliponto');

// 1. Base estrutural (sem entorno, para manter contornos limpos se necessário)
const mc = new MeshCollector();
buildWestArea(mc, PLANTA_DATA);
buildCenterArea(mc, PLANTA_DATA);
buildEastArea(mc, PLANTA_DATA);
buildUndergroundArea(mc, PLANTA_DATA);
const basePath = path.join(outDir, 'skyline-base.glb');
console.log('Built', basePath, mc.writeGLB(basePath, 'cobertura_do_leitao_base'));

// 2. Entorno (topo de prédio + colinas distantes — montado com edges:false, shadow:false!)
const mcEnv = new MeshCollector();
buildEnvironment(mcEnv);
const envPath = path.join(outDir, 'skyline-env.glb');
console.log('Built', envPath, mcEnv.writeGLB(envPath, 'cobertura_do_leitao_env'));

// 3. Detalhamento da Área v1 (Heliponto e Terraço — montado com edges:false + mergeModelParts!)
const v1Path = path.join(outDir, 'skyline-v1-detail.glb');
console.log('Built', v1Path, buildV1DetailGLB(v1Path, PLANTA_DATA));
