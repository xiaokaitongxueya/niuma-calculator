'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { validate, calculate, formatClock, retirement } = require('../calculator.js');

const normal = { salary: 23000, days: [6, 0], start: '09:00', end: '18:00' };
const night = { ...normal, start: '22:00', end: '06:00' };
const at = (day, hour, minute = 0, second = 0, config = normal) =>
  calculate(config, new Date(2026, 11, day, hour, minute, second));

test('检查工资、休息日和上下班时间', () => {
  assert.ok(validate(normal));
  for (const overrides of [{ salary: 0 }, { end: '09:00' }, { days: [6, 6] }, { start: '24:00' }]) {
    assert.ok(!validate({ ...normal, ...overrides }));
  }
});

test('上班前、上班中和下班后', () => {
  assert.equal(at(14, 8).state, 'before');
  assert.equal(at(14, 8).earned, 0);
  assert.equal(at(14, 8).remaining, 36000);
  assert.equal(at(14, 9).state, 'working');
  assert.equal(at(14, 9).earned, 0);
  assert.equal(at(14, 13, 30).earned, 500);
  assert.equal(at(14, 17, 59, 59).remaining, 1);
  assert.equal(at(14, 18).state, 'after');
  assert.equal(at(14, 20).earned, 1000);
  assert.equal(at(14, 20).remaining, 0);
  assert.equal(formatClock(4 * 3600 + 15 * 60 + 3), '04:15:03');
  assert.equal(formatClock(0), '00:00:00');
});

test('单休、双休与自定义休息日', () => {
  assert.equal(at(13, 12).state, 'rest');
  assert.equal(at(13, 12).earned, 0);
  const saturday = at(12, 13, 30, 0, { ...normal, days: [0] });
  assert.equal(saturday.workdays, 27);
  assert.equal(saturday.state, 'working');
  for (let month = 0; month < 12; month++) {
    for (const days of [[6, 0], [0], [1, 3]]) {
      const config = { ...normal, days };
      const last = new Date(2024, month + 1, 0).getDate();
      let total = 0;
      for (let day = 1; day <= last; day++) {
        total += calculate(config, new Date(2024, month, day, 20)).earned;
      }
      assert.equal(Math.round(total * 100), config.salary * 100);
    }
  }
});

test('夜班跨周末及跨年时按上班日期计薪', () => {
  assert.equal(at(12, 2, 0, 0, night).earned, 500);
  assert.equal(at(12, 2, 0, 0, night).remaining, 4 * 3600);
  assert.equal(at(12, 6, 0, 0, night).state, 'rest');
  assert.equal(at(14, 2, 0, 0, night).earned, 0);
  assert.equal(calculate(night, new Date(2027, 0, 1, 2)).earned, 500);
});

const estimate = (year, month, base, now = new Date(2026, 11, 14)) =>
  retirement({ year, month, base }, now);

test('逐项核对三张延迟退休对照表的 408 个出生月份', () => {
  const file = path.join(__dirname, 'retirement.csv');
  const rows = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1);
  const cases = new Set();
  for (const row of rows) {
    const [base, birth, expected] = row.split(',');
    const [year, month] = birth.split('-').map(Number);
    const result = estimate(year, month, Number(base));
    const actual = result.year + '-' + String(result.month).padStart(2, '0');
    assert.equal(actual, expected, row);
    cases.add(base + '/' + birth);
  }
  assert.equal(cases.size, 408);
});

test('退休倒计时按日历拆分整年和余天，保留总天数', () => {
  // 1985 年 3 月出生，原退休年龄 50 岁，目标日为 2040 年 3 月 1 日。
  const countdown = (year, month, day) => {
    const p = estimate(1985, 3, 50, new Date(year, month - 1, day, 23, 59));
    return [p.remainingYears, p.remainingDays, p.days];
  };
  assert.deepEqual(countdown(2038, 2, 28), [2, 2, 732]);
  assert.deepEqual(countdown(2039, 3, 1), [1, 0, 366]);
  assert.deepEqual(countdown(2039, 3, 2), [0, 365, 365]);
  assert.deepEqual(countdown(2040, 2, 29), [0, 1, 1]);
  assert.deepEqual(countdown(2040, 3, 1), [0, 0, 0]);
  assert.deepEqual(countdown(2041, 3, 1), [0, 0, 0]);
  const p = estimate(1990, 5, 60);
  assert.deepEqual([p.remainingYears, p.remainingDays], [26, 138]);
});

test('退休年龄上限、闰日、跨月和无效输入', () => {
  for (const [base, years] of [[60, 63], [55, 58], [50, 55]]) {
    assert.equal(estimate(1990, 5, base).years, years);
  }
  assert.equal(estimate(1964, 12, 60).days, 0);
  assert.equal(estimate(1964, 12, 60).months, 0);
  assert.equal(estimate(1965, 1, 60, new Date(2025, 0, 31, 23, 59, 59)).days, 1);
  assert.equal(estimate(1965, 1, 60, new Date(2025, 1, 1)).days, 0);
  assert.equal(estimate(1985, 3, 50, new Date(2040, 1, 28, 23, 59)).days, 2);
  assert.equal(estimate(1985, 3, 50, new Date(2040, 1, 29)).days, 1);
  for (const args of [[2027, 5, 50], [2026, 13, 55], [1994, 0, 55], [1994, 2, 52]]) {
    assert.equal(estimate(...args), null);
  }
  assert.equal(retirement(null), null);
});
