#!/usr/bin/env node
import { writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDirs = [
  join(__dirname, '../assets/diagrams'),
  join(__dirname, '../static/diagrams'),
];

const STYLES = {
  start:
    'ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#d5e8d4;strokeColor=#82b366;fontStyle=1',
  end: 'ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#f8cecc;strokeColor=#b85450;strokeWidth=2',
  task: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;arcSize=12',
  gateway:
    'rhombus;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontStyle=1',
  service:
    'rounded=1;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;arcSize=12',
};

let cellId = 2;

function resetIds() {
  cellId = 2;
}

function nextId() {
  return String(cellId++);
}

function cell(id, value, style, x, y, w, h, parent = '1', vertex = true) {
  return `        <mxCell id="${id}" value="${escapeXml(
    value,
  )}" style="${style}" vertex="${vertex ? '1' : '0'}" parent="${parent}">
          <mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/>
        </mxCell>`;
}

function edge(id, source, target, label = '', parent = '1', points = '') {
  const labelAttr = label
    ? ` value="${escapeXml(label)}"`
    : '';
  const pointsXml = points
    ? `\n          <mxGeometry relative="1" as="geometry">${points}</mxGeometry>`
    : '\n          <mxGeometry relative="1" as="geometry"/>';
  return `        <mxCell id="${id}"${labelAttr} style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;" edge="1" parent="${parent}" source="${source}" target="${target}">${pointsXml}
        </mxCell>`;
}

function escapeXml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildDiagram(name, diagramId, cells, edges, pageHeight = 1400) {
  const cellsXml = cells.join('\n');
  const edgesXml = edges.join('\n');
  return `  <diagram id="${diagramId}" name="${escapeXml(name)}">
    <mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1100" pageHeight="${pageHeight}" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
${cellsXml}
${edgesXml}
      </root>
    </mxGraphModel>
  </diagram>`;
}

function buildMxfile(diagrams) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" agent="Auth Service Docs" version="22.1.0" type="device">
${diagrams.join('\n')}
</mxfile>
`;
}

function task(label, x, y, w = 220, h = 56, style = STYLES.task) {
  const id = nextId();
  return { id, xml: cell(id, label, style, x, y, w, h) };
}

function gateway(label, x, y) {
  const id = nextId();
  return { id, xml: cell(id, label, STYLES.gateway, x, y, 80, 80) };
}

function startEvent(x, y) {
  const id = nextId();
  return { id, xml: cell(id, 'Start', STYLES.start, x, y, 50, 50) };
}

function endEvent(x, y, label = 'End') {
  const id = nextId();
  return { id, xml: cell(id, label, STYLES.end, x, y, 50, 50) };
}

function buildRegistration() {
  resetIds();
  const cx = 400;
  const cells = [];
  const edges = [];
  const add = (n) => cells.push(n.xml);
  const link = (a, b, label = '') => edges.push(edge(nextId(), a.id, b.id, label));

  const s = startEvent(cx + 85, 40);
  add(s);
  const t1 = task('Открыть форму регистрации', cx, 120);
  add(t1);
  link(s, t1);
  const t2 = task('Ввести email и пароль', cx, 210);
  add(t2);
  link(t1, t2);
  const t3 = task('POST /auth/register', cx, 300, 220, 56, STYLES.service);
  add(t3);
  link(t2, t3);
  const g1 = gateway('Данные<br>валидны?', cx + 70, 390);
  add(g1);
  link(t3, g1);
  const err1 = task('Ошибка валидации', 80, 480);
  add(err1);
  link(g1, err1, 'Нет');
  const e1 = endEvent(115, 580);
  add(e1);
  link(err1, e1);
  const g2 = gateway('Email<br>свободен?', cx + 70, 500);
  add(g2);
  link(g1, g2, 'Да');
  const err2 = task('EMAIL_ALREADY_EXISTS', 720, 580);
  add(err2);
  link(g2, err2, 'Нет');
  const e2 = endEvent(755, 680);
  add(e2);
  link(err2, e2);
  const t4 = task('Создать user<br>status=email_pending', cx, 620);
  add(t4);
  link(g2, t4, 'Да');
  const t5 = task('Создать email<br>verification token', cx, 710);
  add(t5);
  link(t4, t5);
  const t6 = task('Отправить письмо<br>подтверждения', cx, 800);
  add(t6);
  link(t5, t6);
  const t7 = task('Сообщение: подтвердите email', cx, 890);
  add(t7);
  link(t6, t7);
  const e3 = endEvent(cx + 85, 990);
  add(e3);
  link(t7, e3);

  return buildDiagram('Registration', 'bpmn-registration', cells, edges, 1100);
}

function buildLogin() {
  resetIds();
  const cx = 400;
  const cells = [];
  const edges = [];
  const add = (n) => cells.push(n.xml);
  const link = (a, b, label = '') => edges.push(edge(nextId(), a.id, b.id, label));

  const s = startEvent(cx + 85, 40);
  add(s);
  const t1 = task('Форма входа', cx, 120);
  add(t1);
  link(s, t1);
  const t2 = task('POST /auth/login', cx, 210, 220, 56, STYLES.service);
  add(t2);
  link(t1, t2);
  const gFind = gateway('User<br>найден?', cx + 70, 300);
  add(gFind);
  link(t2, gFind);
  const badCreds = task('401 INVALID_CREDENTIALS', 80, 390);
  add(badCreds);
  link(gFind, badCreds, 'Нет');
  const e1 = endEvent(115, 480);
  add(e1);
  link(badCreds, e1);

  const gStatus = gateway('Статус?', cx + 70, 400);
  add(gStatus);
  link(gFind, gStatus, 'Да');
  const pending = task('403 EMAIL_NOT_CONFIRMED', 80, 500);
  add(pending);
  link(gStatus, pending, 'email_pending');
  const e2 = endEvent(115, 590);
  add(e2);
  link(pending, e2);
  const blocked = task('403 ACCOUNT_BLOCKED', 720, 500);
  add(blocked);
  link(gStatus, blocked, 'blocked');
  const e3 = endEvent(755, 590);
  add(e3);
  link(blocked, e3);

  const gPwd = gateway('Пароль<br>верный?', cx + 70, 520);
  add(gPwd);
  link(gStatus, gPwd, 'active');
  const inc = task('failed_login_attempts++', 80, 620);
  add(inc);
  link(gPwd, inc, 'Нет');
  const gBlock = gateway('>= 5?', cx + 90, 720);
  add(gBlock);
  link(inc, gBlock);
  const setBlock = task('status = blocked', 80, 820);
  add(setBlock);
  link(gBlock, setBlock, 'Да');
  const blockResp = task('403 ACCOUNT_BLOCKED', 80, 910);
  add(blockResp);
  link(setBlock, blockResp);
  const e4 = endEvent(115, 1000);
  add(e4);
  link(blockResp, e4);
  const wrong = task('401 INVALID_CREDENTIALS', 280, 820);
  add(wrong);
  link(gBlock, wrong, 'Нет');
  const e5 = endEvent(315, 910);
  add(e5);
  link(wrong, e5);

  const tokens = task('Выдать access + refresh', cx, 640, 240, 56, STYLES.service);
  add(tokens);
  link(gPwd, tokens, 'Да');
  const sess = task('Создать session в БД', cx, 730);
  add(sess);
  link(tokens, sess);
  const reset = task('Сбросить счётчик попыток', cx, 820);
  add(reset);
  link(sess, reset);
  const ok = task('200 — личный кабинет', cx, 910);
  add(ok);
  link(reset, ok);
  const e6 = endEvent(cx + 85, 1000);
  add(e6);
  link(ok, e6);

  return buildDiagram('Login', 'bpmn-login', cells, edges, 1150);
}

function buildPasswordResetRequest() {
  resetIds();
  const cx = 400;
  const cells = [];
  const edges = [];
  const add = (n) => cells.push(n.xml);
  const link = (a, b, label = '') => edges.push(edge(nextId(), a.id, b.id, label));

  const s = startEvent(cx + 85, 40);
  add(s);
  let prev = s;
  const steps = [
    ['Открыть форму восстановления', STYLES.task],
    ['Ввести email', STYLES.task],
    ['POST /auth/password-reset/request', STYLES.service],
  ];
  let y = 120;
  for (const [label, style] of steps) {
    const t = task(label, cx, y, 260, 56, style);
    add(t);
    link(prev, t);
    prev = t;
    y += 90;
  }
  const g1 = gateway('Email<br>валиден?', cx + 90, y);
  add(g1);
  link(prev, g1);
  const err = task('Ошибка валидации', 80, y + 100);
  add(err);
  link(g1, err, 'Нет');
  const e1 = endEvent(115, y + 200);
  add(e1);
  link(err, e1);
  const g2 = gateway('Email в БД?', cx + 90, y + 100);
  add(g2);
  link(g1, g2, 'Да');
  const tok = task('Создать reset token<br>TTL 30 мин', 720, y + 80, 240, 56, STYLES.service);
  add(tok);
  link(g2, tok, 'Да');
  const mail = task('Отправить письмо', 720, y + 170, 200, 56);
  add(mail);
  link(tok, mail);
  const skip = task('Не создавать token', 80, y + 180, 200, 56);
  add(skip);
  link(g2, skip, 'Нет');
  const neutral = task('Нейтральное сообщение<br>(NFR-004)', cx, y + 280, 260, 64);
  add(neutral);
  link(mail, neutral);
  link(skip, neutral);
  const e2 = endEvent(cx + 85, y + 380);
  add(e2);
  link(neutral, e2);

  return buildDiagram('Password Reset Request', 'bpmn-pwd-request', cells, edges, 900);
}

function buildPasswordResetConfirm() {
  resetIds();
  const cx = 400;
  const cells = [];
  const edges = [];
  const add = (n) => cells.push(n.xml);
  const link = (a, b, label = '') => edges.push(edge(nextId(), a.id, b.id, label));

  const s = startEvent(cx + 85, 40);
  add(s);
  let prev = s;
  let y = 120;
  const steps = [
    'Перейти по ссылке из письма',
    'Форма нового пароля',
    'Ввести новый пароль',
    'POST /auth/password-reset/confirm',
  ];
  for (const label of steps) {
    const style = label.startsWith('POST') ? STYLES.service : STYLES.task;
    const t = task(label, cx, y, 280, 56, style);
    add(t);
    link(prev, t);
    prev = t;
    y += 90;
  }
  const g1 = gateway('Пароль<br>валиден?', cx + 100, y);
  add(g1);
  link(prev, g1);
  const err1 = task('VALIDATION_ERROR', 80, y + 100);
  add(err1);
  link(g1, err1, 'Нет');
  const e1 = endEvent(115, y + 200);
  add(e1);
  link(err1, e1);
  const g2 = gateway('Token OK?', cx + 100, y + 100);
  add(g2);
  link(g1, g2, 'Да');
  const err2 = task('TOKEN_INVALID / EXPIRED', 720, y + 120);
  add(err2);
  link(g2, err2, 'Нет');
  const e2 = endEvent(755, y + 220);
  add(e2);
  link(err2, e2);
  let chain = g2;
  y += 200;
  const chainSteps = [
    'Обновить password_hash',
    'Пометить token used',
    'Отозвать refresh tokens (BR-011)',
    'Успех — войти с новым паролем',
  ];
  for (const label of chainSteps) {
    const t = task(label, cx, y, 280, 56);
    add(t);
    link(chain, t, chain === g2 ? 'Да' : '');
    chain = t;
    y += 90;
  }
  const e3 = endEvent(cx + 85, y);
  add(e3);
  link(chain, e3);

  return buildDiagram('Password Reset Confirm', 'bpmn-pwd-confirm', cells, edges, 1100);
}

const files = [
  {
    name: 'bpmn-registration.drawio',
    content: buildMxfile([buildRegistration()]),
  },
  {
    name: 'bpmn-login.drawio',
    content: buildMxfile([buildLogin()]),
  },
  {
    name: 'bpmn-password-reset.drawio',
    content: buildMxfile([
      buildPasswordResetRequest(),
      buildPasswordResetConfirm(),
    ]),
  },
];

for (const dir of outDirs) {
  mkdirSync(dir, { recursive: true });
  for (const { name, content } of files) {
    writeFileSync(join(dir, name), content, 'utf8');
  }
}

console.log('Generated:');
for (const dir of outDirs) {
  for (const { name } of files) {
    console.log(`  ${join(dir, name)}`);
  }
}
