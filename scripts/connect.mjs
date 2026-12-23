// 帧屿 AI → WorkBuddy. Node.js 20+. No npm packages or shell commands.
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const site = 'https://zhenyuhub.com';
const models = ['gt-6.3-astra', 'gm-4-neon', 'gm-4-carbon'];
const packages = {
  "windows_amd64": {
    "file": "tokengo_0.1.0-preview.67_windows_amd64.zip",
    "bytes": 3996539,
    "archive": "395e3def4459fafd5f8980d02b77cec6a8096b0441ae72c9ea4aa47a0ece16b6",
    "binary": "5649276a58ec79234fe106431918b6ab266682aa1eeee95ab73f4ae3fdb36aaf"
  },
  "windows_arm64": {
    "file": "tokengo_0.1.0-preview.67_windows_arm64.zip",
    "bytes": 3578733,
    "archive": "51e772c28b05c2336f987e047f1246cf20fa4fa31408d02ce6eb0e2672416e85",
    "binary": "8158b68c17afa44ce863cc46b5df608e9245a3d305ea6409eeafa1a4a90dc24c"
  },
  "darwin_amd64": {
    "file": "tokengo_0.1.0-preview.67_darwin_amd64.tar.gz",
    "bytes": 3845066,
    "archive": "aa5ac77ff13e17a4ad0480d874ad354809fe9c9f8c22e4c0422eb2e3a1a74d7f",
    "binary": "a7a4551c0444f7f037e091377c6a8bbc0c62ca22de7833e1cd38fcbcf42115ac"
  },
  "darwin_arm64": {
    "file": "tokengo_0.1.0-preview.67_darwin_arm64.tar.gz",
    "bytes": 3555715,
    "archive": "303ff64023735982cc4a15c586fbf4196206aa39e30d77643cb0b295b9a7387b",
    "binary": "678034d5ff7f7c4597ed1345fe08566a2fea6830947fcb2ed09ad92b578de07e"
  }
};
const win = process.platform === 'win32';
const system = win ? join(process.env.SystemRoot, 'System32') : '/usr/bin';
const native = name => join(system, name + (win ? '.exe' : ''));
const hash = data => createHash('sha256').update(data).digest('hex');
const fail = msg => { throw new Error(msg); };
const agent = ['--agent','workbuddy','--site',site,'--locale','zh-CN'];
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^TOKENGO_/i.test(k)));
const options = { windowsHide: true, env, stdio: ['ignore','pipe','pipe'] };

function connector() {
  const key = (win ? 'windows' : process.platform) + '_' + (process.arch === 'x64' ? 'amd64' : process.arch);
  const pkg = packages[key];
  if (!pkg) fail('当前只支持 Windows 或 macOS 的 x64、ARM64 桌面版。');
  const dir = join(homedir(), '.zhenyu-workbuddy', key, pkg.binary.slice(0,16));
  const name = win ? 'tokengo.exe' : 'tokengo';
  const exe = join(dir, name);
  if (!existsSync(exe)) {
    mkdirSync(dir,{ recursive: true, mode: 0o700 });
    const tmp = mkdtempSync(join(dir,'fetch-'));
    try {
      const url = site + '/downloads/cli/sha256/' + pkg.archive + '/' + pkg.file;
      const archive = join(tmp,pkg.file);
      const dl = spawnSync(native('curl'), ['-q','-fsS','--proto','=https','--max-time','65',
        '--retry','1','--max-filesize',String(pkg.bytes),'-o',archive,url], {...options,timeout:140000});
      if (dl.status !== 0) fail('无法安全下载连接工具。请检查网络，或用帧屿官网的「本地接入」。');
      const data = readFileSync(archive);
      if (data.length !== pkg.bytes || hash(data) !== pkg.archive) fail('连接工具压缩包校验失败，已停止。');
      const unpack = spawnSync(native('tar'), ['-xOf',archive,name], {...options,timeout:15000,maxBuffer:16*1024*1024});
      if (unpack.status !== 0 || hash(unpack.stdout) !== pkg.binary) fail('连接工具解压或校验失败，已停止。');
      writeFileSync(join(tmp,name), unpack.stdout, {flag:'wx', mode:0o700});
      renameSync(join(tmp,name),exe);
    } finally {
      rmSync(tmp,{recursive:true,force:true});
    }
  }
  if (hash(readFileSync(exe)) !== pkg.binary) fail('当前连接工具校验失败，已拒绝运行。请重新获取正版连接工具。');
  return exe;
}

function status(exe) {
  const r = spawnSync(exe,['agent','status',...agent],{...options,timeout:25000});
  if (r.status !== 0) fail('无法读取接入状态，已停止。请在帧屿官网检查本机授权。');
  const s = JSON.parse(r.stdout.toString('utf8'));
  if (s.agent !== 'workbuddy') fail('连接工具返回了其他客户端，已停止。');
  return s;
}

function report(s) {
  console.log('WorkBuddy · 文本模型' + (s.provider_ready ? '已就绪' : '未就绪') +
    '，工具' + (s.tools_ready ? '已就绪' : '未就绪') +
    '，账户查询' + (s.account_queries_ready ? '已就绪' : '未就绪') + '。');
}

// Keep the short-lived pairing URL out of chat, logs and the clipboard.
function openLogin(url) {
  if (!/^https:\/\/zhenyuhub\.com\/zh-CN\/cli\/authorize\?code=[A-Za-z0-9-]{12}$/.test(url)) return false;
  const launch = win ? [native('rundll32'), ['url.dll,FileProtocolHandler',url]] : [native('open'), [url]];
  return spawnSync(...launch,{...options,timeout:15000}).status === 0;
}

async function authorize(exe,model) {
  const p = spawn(exe,['agent','connect',...agent,'--model',model,'--no-browser'],options);
  let opened = false, reason = '';
  function cancel(message) {
    reason = message;
    p.kill();
  }
  const stop = () => cancel('已取消。');
  process.once('SIGINT',stop);
  process.once('SIGTERM',stop);
  const timer = setTimeout(() => cancel('等待授权超时。'), 480000);
  for (const stream of [p.stdout,p.stderr]) {
    createInterface({input:stream}).on('line',line => {
      const url = line.trim();
      if (!opened && !reason && /^https?:\/\//i.test(url)) {
        opened = openLogin(url);
        if (!opened) cancel('未能打开经过校验的帧屿授权页。');
        else console.log('请在浏览器核对 zhenyuhub.com、账户与权限，仅批准自己刚发起的请求。若只显示首页，请点右上角「登录」。');
      }
    });
  }
  const code = await new Promise(resolve => {
    p.once('error',() => resolve(-1));
    p.once('close',resolve);
  });
  clearTimeout(timer);
  process.off('SIGINT',stop);
  process.off('SIGTERM',stop);
  if (code !== 0 || reason) fail((reason || '授权未完成。') + '请关闭旧页面并检查接入状态，不会自动重试。');
}

async function main([cmd,model,consent,...rest]) {
  const connect = cmd === 'connect' && models.includes(model) && consent === '--confirm-full' && !rest.length;
  if (!connect && !(cmd === 'status' && model === undefined)) {
    fail('用法：status，或在用户同意完整授权后使用 connect <模型ID> --confirm-full。支持 ' + models.join('、'));
  }
  const exe = connector();
  const s = status(exe);
  report(s);
  if (!connect) return;
  if (s.status !== 'not_connected' || s.provider_status !== 'not_connected' ||
      s.provider_ready !== false || s.tools_ready !== false || s.account_queries_ready !== false) {
    fail('检测到已有或不完整的连接，未发起重新授权。请先在官网核对已有配置。');
  }
  console.log('正在为 WorkBuddy 申请帧屿完整接入，目标模型 ' + model + '。不会自动充值或发送测试对话。');
  await authorize(exe,model);
  const result = status(exe);
  report(result);
  if (result.provider_ready !== true) fail('暂未确认模型配置生效。请检查本地接入页面，不要重复授权。');
  console.log('连接工具已确认文本接入。请新建对话或重启 WorkBuddy，在模型列表核对 ' + model + '。尚未测试实际推理。');
}

main(process.argv.slice(2)).catch(e => {
  console.error(e.constructor === Error && !e.code ? e.message : '无法完成接入。请检查网络、本机权限和连接工具版本。');
  process.exitCode = 1;
});
