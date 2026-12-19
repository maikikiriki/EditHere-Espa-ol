/**
 * Unified environment diagnostics (`edithere-cli doctor`).
 * Inspects Desktop CLI, Node.js runtime, bundled Web Agent, Playwright availability,
 * loopback preview port status, and AI host skill installations.
 */
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { inspectDesktopCli } from './desktop-locator.mjs';
import { inspectHostSkills } from './init.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function probeTcpPort(port, host = '127.0.0.1', timeoutMs = 400) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    const done = (listening) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(listening);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

function detectPlaywright(cwd) {
  const loaders = [
    createRequire(path.join(cwd, 'package.json')),
    createRequire(import.meta.url),
  ];
  for (const loader of loaders) {
    for (const pkg of ['playwright', 'playwright-core']) {
      try {
        const resolved = loader.resolve(pkg);
        return { installed: true, package: pkg, resolved };
      } catch {
        // continue
      }
    }
  }
  return { installed: false, package: null, resolved: null };
}

/**
 * Run all EditHere readiness checks without mutating system state.
 */
export async function runDoctor({
  cwd = process.cwd(),
  env = process.env,
  homeDir = os.homedir(),
  probePort = true,
  probeDesktop = true,
  spanish = false,
} = {}) {
  const nodeVersion = process.versions.node;
  const nodeMajor = Number(nodeVersion.split('.')[0]);
  const node = {
    executable: process.execPath,
    version: nodeVersion,
    compatOk: nodeMajor >= 18,
    mcpAppsOk: nodeMajor >= 20,
  };

  const desktop = probeDesktop
    ? inspectDesktopCli({ env })
    : { found: false, path: null, source: 'skipped', version: null, supportsVideo: false, supportsImageSet: false, running: null };

  const webFiles = {
    offlineHtml: fs.existsSync(path.join(ROOT, 'web', 'EditHere.html')),
    agentCli: fs.existsSync(path.join(ROOT, 'web', 'agent.cjs')),
    mcpBundle: fs.existsSync(path.join(ROOT, 'web', 'mcp', 'server.bundle.cjs')),
    unifiedCli: fs.existsSync(path.join(ROOT, 'cli', 'edithere.mjs')),
    unifiedMcp: fs.existsSync(path.join(ROOT, 'cli', 'unified-mcp.mjs')),
    canonicalSkill: fs.existsSync(path.join(ROOT, 'skills', 'edithere', 'SKILL.md')),
  };

  const port = Number(env.EDITHERE_WEB_PORT || 7330);
  const validPort = Number.isInteger(port) && port >= 1 && port <= 65535;
  const portBusy = probePort && validPort ? await probeTcpPort(port) : false;

  const playwright = detectPlaywright(cwd);
  const skillInspection = inspectHostSkills({ homeDir, env });
  const hosts = skillInspection.hosts;

  const webReady = webFiles.agentCli && webFiles.offlineHtml && webFiles.mcpBundle;
  const activeRoute = desktop.found ? 'desktop' : (webReady && node.compatOk ? 'web' : 'unavailable');
  const ok = Boolean(node.compatOk && webFiles.canonicalSkill && (desktop.found || webReady));

  const outdatedSkillHosts = hosts.filter((h) => ['outdated', 'legacy', 'path-stale'].includes(h.skillStatus));
  const recommendations = [];
  if (!desktop.found) {
    recommendations.push(spanish ? `No se encontró edithere-cli de escritorio. La CLI y MCP usarán la interfaz web. Para usar la captura nativa, el OCR y el vídeo, instala la versión de escritorio. Versiones originales en https://github.com/Inginnng/EditHere/releases/latest` : 'Desktop edithere-cli was not detected; unified CLI/MCP will auto-route to the bundled Web workbench. Install Desktop from https://github.com/Inginnng/EditHere/releases/latest for native screenshot/OCR/video support.');
  } else if (!desktop.supportsVideo) {
    recommendations.push(spanish ? `La versión de escritorio ${desktop.version || "desconocida"} es anterior a 0.10.0. Actualiza para anotar vídeos.` : `Desktop edithere-cli ${desktop.version || 'unknown'} is older than 0.10.0; upgrade to unlock video annotation.`);
  }
  if (!node.mcpAppsOk) {
    recommendations.push(spanish ? `Node.js ${nodeVersion} permite usar el navegador en modo de compatibilidad (18 o posterior). MCP Apps requiere Node.js 20 o posterior.` : `Node.js ${nodeVersion} works for browser compatibility mode (18+); upgrade to Node.js 20+ for MCP Apps.`);
  }
  if (!hosts.some((h) => h.skillInstalled || h.webSkillInstalled)) {
    recommendations.push(spanish ? `Ningún asistente de IA tiene instalada la skill de EditHere. Ejecuta node cli/edithere.mjs init` : 'No AI host has EditHere skill installed yet. Run: node cli/edithere.mjs init');
  } else if (outdatedSkillHosts.length > 0) {
    recommendations.push(spanish ? `Hay que actualizar la skill o su ruta en ${outdatedSkillHosts.map((h) => h.id).join(", ")}. Ejecuta node cli/edithere.mjs init --update` : `Outdated EditHere skill detected (${outdatedSkillHosts.map((h) => h.id).join(', ')}). Run: node cli/edithere.mjs init --update`);
  }
  if (!playwright.installed) {
    recommendations.push(spanish ? `No se encontró Playwright en el directorio actual. Es necesario para capture-web.mjs. Puedes seguir usando las herramientas de captura del navegador del asistente.` : 'Optional: Playwright was not found in the current working directory (capture-web.mjs needs Playwright; host browser screenshot tools still work).');
  }

  return {
    ok,
    summary: {
      activeRoute,
      desktopAvailable: desktop.found,
      webAvailable: webReady,
      nodeOk: node.compatOk,
      bundledSkillVersion: skillInspection.bundledSkillVersion,
      installedHosts: hosts.filter((h) => h.skillInstalled || h.webSkillInstalled).map((h) => h.id),
    },
    desktop,
    node,
    web: {
      ready: webReady,
      port: validPort ? port : null,
      portListening: portBusy,
      files: webFiles,
    },
    playwright,
    hosts,
    recommendations,
  };
}

export function formatDoctorReport(report) {
  const states = { outdated: 'desactualizada', legacy: 'anterior', newer: 'más reciente', 'path-stale': 'ruta obsoleta', 'up-to-date': 'al día' };
  const lines = [];
  lines.push(`EditHere Doctor — ruta activa: ${report.summary.activeRoute.toUpperCase()} (${report.ok ? 'LISTO' : 'REQUIERE ATENCIÓN'})`);
  lines.push('');
  lines.push(`[Escritorio] ${report.desktop.found ? `OK (${report.desktop.version || 'desconocida'} mediante ${report.desktop.source}: ${report.desktop.path})` : `Sin instalar (${report.desktop.error?.replace(/^Desktop (.+) not found via EDITHERE_CLI, PATH, or default install paths[.]$/, 'No se encontró $1 en EDITHERE_CLI, PATH ni en las rutas habituales.').replace('EDITHERE_CLI points to a missing or non-executable binary:', 'EDITHERE_CLI no apunta a un ejecutable válido:') || 'alternativa web activa'})`}`);
  lines.push(`[Node.js] ${report.node.compatOk ? 'OK' : 'VERSIÓN ANTIGUA'} v${report.node.version} (${report.node.executable})`);
  lines.push(`[Alternativa web] ${report.web.ready ? 'OK' : 'INCOMPLETA'} (puerto ${report.web.port}${report.web.portListening ? ' en escucha' : ' libre'})`);
  lines.push(`[Playwright] ${report.playwright.installed ? `OK (${report.playwright.package})` : 'No se encontró en el directorio actual (opcional para capture-web.mjs)'}`);
  lines.push(`[Skill incluida] v${report.summary.bundledSkillVersion || 'desconocida'}`);
  const detectedHosts = report.hosts.filter((h) => h.present || h.skillInstalled || (h.otherVariants && h.otherVariants.length > 0));
  lines.push(`[Asistentes de IA] detectados ${detectedHosts.length} de ${report.hosts.length} compatibles`);
  for (const h of detectedHosts) {
    const baseState = h.skillInstalled
      ? `skill ${h.skillVersion ? `v${h.skillVersion} ` : ''}[${states[h.skillStatus] || 'instalada'}]`
      : 'detectado (falta la skill)';
    const extra = h.otherVariants && h.otherVariants.length ? ` + ${h.otherVariants.join(', ')}` : '';
    lines.push(`  - ${h.id}: ${baseState}${extra} (${h.skillPath})`);
  }
  if (report.recommendations.length) {
    lines.push('');
    lines.push('[Recomendaciones]');
    for (const rec of report.recommendations) {
      lines.push(`  * ${rec}`);
    }
  }
  return lines.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const asJson = process.argv.includes('--json');
  runDoctor({ spanish: !asJson }).then((report) => {
    console.log(asJson ? JSON.stringify(report, null, 2) : formatDoctorReport(report));
    if (!report.ok) process.exitCode = 1;
  }).catch((error) => {
    console.error(JSON.stringify({ ok: false, error: error.message }));
    process.exitCode = 1;
  });
}
