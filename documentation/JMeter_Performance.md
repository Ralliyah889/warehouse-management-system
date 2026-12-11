# Apache JMeter Performance Testing Documentation
## `jmeter-tests/` Test Plans, Execution Guide & Observed Results

---

## 1. Test Plans Overview

All three JMeter test plans live inside `jmeter-tests/` and use standard built-in Apache JMeter 5.6.3 elements:
- `SetupThreadGroup` (authenticates once via `POST /api/auth/login`, extracts JWT via `JSONPostProcessor`, publishes `authToken` via `JSR223PostProcessor`)
- `ThreadGroup` (concurrent virtual users, ramp-up, scheduler duration)
- `HTTP Request Defaults` & `HTTP Header Manager` (`Authorization: Bearer ${__P(authToken)}`)
- `HTTP Request Sampler` & `Response Assertion` (`200 OK`)
- `Summary Report` and `Aggregate Report` listeners

| Scenario | Test Plan File | Target API(s) | Concurrency Profile |
|---|---|---|---|
| **Scenario 1: Load Testing** | [`load-testing.jmx`](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/jmeter-tests/load-testing.jmx) | `GET /api/products` | 50 concurrent users, 10s ramp-up, 30s sustained duration |
| **Scenario 2: Stress Testing** | [`stress-testing.jmx`](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/jmeter-tests/stress-testing.jmx) | `GET /api/products?search=...` | Stepped concurrency: 50 → 150 → 300 virtual users over 35s |
| **Scenario 3: Spike Testing** | [`spike-testing.jmx`](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/jmeter-tests/spike-testing.jmx) | `GET /api/products`, `GET /api/dashboard` | 15 baseline users + sudden burst of +200 users in 1s (`t=10s–22s`) + recovery |

---

## 2. Execution Instructions

### A. Non-GUI Mode + HTML Dashboard Generation (Recommended)
Ensure MongoDB (`:27017`) and Express Backend (`:5001`) are running first.

**Scenario 1 – Load Test:**
```bash
rm -rf jmeter-tests/results/load-results.jtl jmeter-tests/reports/load-report
jmeter -n -t jmeter-tests/load-testing.jmx \
  -l jmeter-tests/results/load-results.jtl \
  -j jmeter-tests/results/load-jmeter.log \
  -e -o jmeter-tests/reports/load-report
```

**Scenario 2 – Stress Test:**
```bash
rm -rf jmeter-tests/results/stress-results.jtl jmeter-tests/reports/stress-report
jmeter -n -t jmeter-tests/stress-testing.jmx \
  -l jmeter-tests/results/stress-results.jtl \
  -j jmeter-tests/results/stress-jmeter.log \
  -e -o jmeter-tests/reports/stress-report
```

**Scenario 3 – Spike Test:**
```bash
rm -rf jmeter-tests/results/spike-results.jtl jmeter-tests/reports/spike-report
jmeter -n -t jmeter-tests/spike-testing.jmx \
  -l jmeter-tests/results/spike-results.jtl \
  -j jmeter-tests/results/spike-jmeter.log \
  -e -o jmeter-tests/reports/spike-report
```

### B. GUI Mode (Interactive Inspection)
1. Launch JMeter GUI:
   ```bash
   jmeter
   ```
2. Select **File → Open** and choose `load-testing.jmx`, `stress-testing.jmx`, or `spike-testing.jmx`.
3. Click **Summary Report** or **Aggregate Report**, then press **Start (Green Play)**. *(Note: JMeter recommends running heavy load in Non-GUI mode to avoid GUI memory overhead.)*

---

## 3. Actual Observed Execution Results
*(Executed on macOS 15.8.1 with Apache JMeter 5.6.3 against local Node.js v22 Express backend on `:5001` and MongoDB 8.0 on `:27017`.)*

### Scenario 1: Load Testing (50 Concurrent Users)
Source: [`load-report/statistics.json`](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/jmeter-tests/reports/load-report/statistics.json)

| Sampler / Metric | Samples | Error % | Avg (ms) | Median (ms) | 90th Pct (ms) | 95th Pct (ms) | 99th Pct (ms) | Min / Max (ms) | Throughput (req/s) |
|---|---|---|---|---|---|---|---|---|---|
| `GET /api/products (Product Listing)` | 17,464 | 0.00% | 70.39 | 49.0 | 145.0 | 177.0 | 257.0 | 2 / 442 | 580.53 |
| **Total (incl. 1 setup login)** | **17,465** | **0.00%** | **70.40** | **49.0** | **145.0** | **177.0** | **257.0** | **2 / 442** | **571.87** |

**Observation:** Under steady 50-user concurrency, the Product Listing API sustained **580.53 requests/sec** with **0.00% errors** and median latency of **49 ms**.

---

### Scenario 2: Stress Testing (50 → 150 → 300 Stepped Concurrent Users)
Source: [`stress-report/statistics.json`](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/jmeter-tests/reports/stress-report/statistics.json)

| Wave / Search Endpoint | Samples | Error % | Avg (ms) | Median (ms) | 90th Pct (ms) | 99th Pct (ms) | Max (ms) | Throughput (req/s) |
|---|---|---|---|---|---|---|---|---|
| Wave 1 (50 users): `?search=Scanner` | 16,306 | 0.00% | 100.07 | 46.0 | 267.0 | 572.86 | 858 | 463.26 |
| Wave 2 (+100 = 150 users): `?search=WMS` | 11,306 | 0.00% | 200.13 | 157.0 | 357.0 | 752.93 | 905 | 448.85 |
| Wave 3 (+150 = 300 users): `?search=Safety` | 5,045 | 0.00% | 376.10 | 300.0 | 541.0 | 2,489.84 | 3,925 | 332.67 |
| **Total Stress Run** | **32,658** | **0.00%** | **177.36** | **242.0** | **409.0** | **792.00** | **3,925** | **913.69** |

**Observation:** Mean response time scaled cleanly at 50 users (100 ms overall across run / 36 ms in initial 8s window), doubled at 150 users (200 ms), and reached a clear tail-latency knee around **300 concurrent users** (376 ms mean, 2,489 ms p99, 3,925 ms max) due to regex search queuing across MongoDB and single-process Node.js event loop, while still maintaining **0.00% HTTP errors**.

---

### Scenario 3: Spike Testing (15 Baseline + 200-User Sudden Burst)
Source: [`spike-report/statistics.json`](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/jmeter-tests/reports/spike-report/statistics.json)

| Sampler | Samples | Error % | Avg (ms) | Median (ms) | 90th Pct (ms) | 99th Pct (ms) | Max (ms) | Throughput (req/s) |
|---|---|---|---|---|---|---|---|---|
| `GET /api/products (Baseline Inventory)` | 9,108 | 0.00% | 52.78 | 33.0 | 82.0 | 517.91 | 2,407 | 260.15 |
| `GET /api/products (Spike Load)` | 3,362 | 0.00% | 388.24 | 214.0 | 634.0 | 4,492.14 | 8,207 | 269.52 |
| `GET /api/dashboard (Spike Summary)` | 3,251 | 0.00% | 277.22 | 198.0 | 573.8 | 847.00 | 872 | 261.10 |
| **Total Spike Run** | **15,722** | **0.00%** | **170.93** | **50.0** | **444.7** | **857.00** | **8,207** | **443.54** |

**Observation:** During the 1-second burst to 215 concurrent users, peak response time spiked to **8,207 ms** (`p99: 4,492 ms`) as incoming sockets queued; however, **0 requests failed (0.00% error)** and once the burst ended (`t=22s–35s`), average latency in the final 9-second recovery interval dropped back to **69 ms**, confirming graceful post-spike server stability.

---

## 4. HTML Report Locations
- Load Test Dashboard: `jmeter-tests/reports/load-report/index.html`
- Stress Test Dashboard: `jmeter-tests/reports/stress-report/index.html`
- Spike Test Dashboard: `jmeter-tests/reports/spike-report/index.html`
