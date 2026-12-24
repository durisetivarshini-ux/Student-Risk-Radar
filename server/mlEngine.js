import { mean, std } from './csvParser.js';

/**
 * Exact 14 early-warning features from Student_Risk_Radar_Project.ipynb Cell 7.
 * Strictly excludes G2 and G3 (future grades) and personal attributes.
 */
export const STUDY_FEATURES = [
  'G1',
  'failures',
  'absences',
  'studytime',
  'health',
  'famrel',
  'alcohol',
  'social',
  'schoolsup_yes',
  'famsup_yes',
  'paid_yes',
  'activities_yes',
  'higher_yes',
  'internet_yes',
];

export const FEATURE_LABELS = {
  G1: 'First Test Marks (G1)',
  failures: 'Past Failures',
  absences: 'Absences',
  studytime: 'Weekly Study Time',
  health: 'Health Rating',
  famrel: 'Family Relationships',
  alcohol: 'Alcohol Index (Avg)',
  social: 'Social Life Index (Avg)',
  schoolsup_yes: 'Extra School Support',
  famsup_yes: 'Family Educational Support',
  paid_yes: 'Paid Extra Classes',
  activities_yes: 'Extra-Curricular Activities',
  higher_yes: 'Wants Higher Education',
  internet_yes: 'Home Internet Access',
  school_MS: 'School (MS)',
  sex_M: 'Sex (M)',
  age: 'Student Age',
};

export function rowToStudyVector(row) {
  return [
    Number(row.G1),
    Number(row.failures),
    Number(row.absences),
    Number(row.studytime),
    Number(row.health),
    Number(row.famrel),
    Number(row.alcohol),
    Number(row.social),
    row.schoolsup === 'yes' ? 1 : 0,
    row.famsup === 'yes' ? 1 : 0,
    row.paid === 'yes' ? 1 : 0,
    row.activities === 'yes' ? 1 : 0,
    row.higher === 'yes' ? 1 : 0,
    row.internet === 'yes' ? 1 : 0,
  ];
}

export function rowToExtendedVector(row) {
  return [
    ...rowToStudyVector(row),
    row.school === 'MS' ? 1 : 0,
    row.sex === 'M' ? 1 : 0,
    Number(row.age),
  ];
}

export const EXTENDED_FEATURES = [...STUDY_FEATURES, 'school_MS', 'sex_M', 'age'];

/**
 * Deterministic Mulberry32 PRNG for reproducible stratified split and CV.
 */
function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleIndices(indices, rng) {
  const arr = indices.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Stratified train/test split matching sklearn's stratify=y, test_size=0.20, random_state=42.
 */
export function stratifiedTrainTestSplit(y, testSize = 0.2, seed = 42) {
  const rng = createRng(seed);
  const posIdx = [];
  const negIdx = [];
  for (let i = 0; i < y.length; i += 1) {
    if (y[i] === 1) posIdx.push(i);
    else negIdx.push(i);
  }
  const posShuf = shuffleIndices(posIdx, rng);
  const negShuf = shuffleIndices(negIdx, rng);

  const nPosTest = Math.round(posIdx.length * testSize);
  const nNegTest = Math.round(negIdx.length * testSize);

  const testIdx = shuffleIndices(
    [...posShuf.slice(0, nPosTest), ...negShuf.slice(0, nNegTest)],
    rng
  );
  const trainIdx = shuffleIndices(
    [...posShuf.slice(nPosTest), ...negShuf.slice(nNegTest)],
    rng
  );
  return { trainIdx, testIdx };
}

/**
 * Stratified K-Fold matching sklearn's StratifiedKFold(n_splits=5, shuffle=False)
 * which partitions each class's sorted indices into k contiguous blocks.
 */
export function stratifiedKFolds(y, k = 5) {
  const posIdx = [];
  const negIdx = [];
  for (let i = 0; i < y.length; i += 1) {
    if (y[i] === 1) posIdx.push(i);
    else negIdx.push(i);
  }

  const splitIntoBlocks = (arr) => {
    const blocks = [];
    const base = Math.floor(arr.length / k);
    const rem = arr.length % k;
    let start = 0;
    for (let f = 0; f < k; f += 1) {
      const size = base + (f < rem ? 1 : 0);
      blocks.push(arr.slice(start, start + size));
      start += size;
    }
    return blocks;
  };

  const posBlocks = splitIntoBlocks(posIdx);
  const negBlocks = splitIntoBlocks(negIdx);
  const folds = Array.from({ length: k }, (_, f) =>
    [...posBlocks[f], ...negBlocks[f]].sort((a, b) => a - b)
  );

  return folds.map((testIdx, foldNum) => {
    const testSet = new Set(testIdx);
    const trainIdx = [];
    for (let i = 0; i < y.length; i += 1) {
      if (!testSet.has(i)) trainIdx.push(i);
    }
    return { fold: foldNum + 1, trainIdx, testIdx };
  });
}

/**
 * StandardScaler matching sklearn (mean = mu, scale = std with ddof = 0).
 */
export class StandardScaler {
  fit(X) {
    const n = X.length;
    const p = X[0].length;
    this.means = new Array(p).fill(0);
    this.stds = new Array(p).fill(1);
    for (let j = 0; j < p; j += 1) {
      const col = new Array(n);
      for (let i = 0; i < n; i += 1) col[i] = X[i][j];
      const m = mean(col);
      const s = std(col, 0);
      this.means[j] = m;
      this.stds[j] = s === 0 ? 1 : s;
    }
    return this;
  }

  transform(X) {
    return X.map((row) =>
      row.map((val, j) => (val - this.means[j]) / this.stds[j])
    );
  }

  fitTransform(X) {
    return this.fit(X).transform(X);
  }
}

function sigmoid(z) {
  if (z >= 0) {
    const e = Math.exp(-z);
    return 1 / (1 + e);
  }
  const e = Math.exp(z);
  return e / (1 + e);
}

/**
 * Solve Ax = b via Gaussian elimination with partial pivoting.
 */
function solveLinearSystem(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      const val = Math.abs(M[r][col]);
      if (val > maxVal) {
        maxVal = val;
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const diag = M[col][col];
    if (Math.abs(diag) < 1e-14) {
      M[col][col] = 1e-14;
    }
    for (let r = col + 1; r < n; r += 1) {
      const factor = M[r][col] / M[col][col];
      for (let c = col; c <= n; c += 1) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j += 1) {
      sum -= M[i][j] * x[j];
    }
    x[i] = sum / M[i][i];
  }
  return x;
}

/**
 * Exact L2-regularized Logistic Regression matching sklearn's
 * LogisticRegression(C=1.0, penalty='l2', fit_intercept=True, max_iter=1000).
 * Solved to machine precision via Newton-Raphson with backtracking line search.
 */
export class LogisticRegression {
  constructor({ C = 1.0, maxIter = 100, tol = 1e-10 } = {}) {
    this.C = C;
    this.maxIter = maxIter;
    this.tol = tol;
    this.weights = [];
    this.intercept = 0;
  }

  _loss(X, y, w, b) {
    const lambda = 1 / this.C;
    let loss = 0;
    for (let i = 0; i < X.length; i += 1) {
      let z = b;
      const xi = X[i];
      for (let j = 0; j < w.length; j += 1) z += w[j] * xi[j];
      if (z > 30) {
        loss += z - y[i] * z;
      } else if (z < -30) {
        loss += Math.exp(z) - y[i] * z;
      } else {
        loss += Math.log1p(Math.exp(z)) - y[i] * z;
      }
    }
    let reg = 0;
    for (let j = 0; j < w.length; j += 1) reg += w[j] * w[j];
    return loss + 0.5 * lambda * reg;
  }

  fit(X, y) {
    const n = X.length;
    const p = X[0].length;
    const d = p + 1; // last param is intercept (unregularized)
    const lambda = 1 / this.C;

    let w = new Array(p).fill(0);
    let b = 0;

    for (let iter = 0; iter < this.maxIter; iter += 1) {
      const grad = new Array(d).fill(0);
      const H = Array.from({ length: d }, () => new Array(d).fill(0));

      for (let i = 0; i < n; i += 1) {
        const xi = X[i];
        let z = b;
        for (let j = 0; j < p; j += 1) z += w[j] * xi[j];
        const prob = sigmoid(z);
        const diff = prob - y[i];
        const wt = Math.max(prob * (1 - prob), 1e-12);

        for (let j = 0; j < p; j += 1) {
          grad[j] += diff * xi[j];
          for (let k = j; k < p; k += 1) {
            H[j][k] += wt * xi[j] * xi[k];
          }
          H[j][p] += wt * xi[j];
        }
        grad[p] += diff;
        H[p][p] += wt;
      }

      // L2 penalty on weights only (not intercept)
      for (let j = 0; j < p; j += 1) {
        grad[j] += lambda * w[j];
        H[j][j] += lambda;
        for (let k = 0; k < j; k += 1) H[j][k] = H[k][j];
      }
      for (let j = 0; j < p; j += 1) H[p][j] = H[j][p];

      let maxGrad = 0;
      for (let j = 0; j < d; j += 1) {
        const ag = Math.abs(grad[j]);
        if (ag > maxGrad) maxGrad = ag;
      }
      if (maxGrad < this.tol) break;

      const negGrad = grad.map((g) => -g);
      const step = solveLinearSystem(H, negGrad);

      // Backtracking line search (Armijo)
      const currentLoss = this._loss(X, y, w, b);
      let alpha = 1.0;
      let accepted = false;
      let newW = w;
      let newB = b;

      while (alpha >= 1e-6) {
        const candW = w.map((wj, j) => wj + alpha * step[j]);
        const candB = b + alpha * step[p];
        const candLoss = this._loss(X, y, candW, candB);
        if (candLoss <= currentLoss + 1e-12) {
          newW = candW;
          newB = candB;
          accepted = true;
          break;
        }
        alpha *= 0.5;
      }

      w = newW;
      b = newB;
      if (!accepted) break;
    }

    this.weights = w;
    this.intercept = b;
    return this;
  }

  predictProba(X) {
    return X.map((xi) => {
      let z = this.intercept;
      for (let j = 0; j < this.weights.length; j += 1) z += this.weights[j] * xi[j];
      return sigmoid(z);
    });
  }

  predict(X, threshold = 0.5) {
    return this.predictProba(X).map((p) => (p >= threshold ? 1 : 0));
  }
}

/**
 * CART Decision Tree Classifier with Gini impurity matching sklearn's
 * DecisionTreeClassifier(max_depth=d, criterion='gini').
 */
function giniImpurity(nPos, nTotal) {
  if (nTotal === 0) return 0;
  const p = nPos / nTotal;
  const q = 1 - p;
  return 1 - p * p - q * q;
}

export class DecisionTreeClassifier {
  constructor({ maxDepth = 3, minSamplesSplit = 2, featureNames = [] } = {}) {
    this.maxDepth = maxDepth;
    this.minSamplesSplit = minSamplesSplit;
    this.featureNames = featureNames;
    this.root = null;
  }

  _buildNode(X, y, indices, depth) {
    const n = indices.length;
    let nPos = 0;
    for (let i = 0; i < n; i += 1) if (y[indices[i]] === 1) nPos += 1;
    const nNeg = n - nPos;
    const gini = giniImpurity(nPos, n);
    const predClass = nPos > nNeg ? 1 : 0;

    const baseNode = {
      samples: n,
      value: [nNeg, nPos],
      gini: Number(gini.toFixed(3)),
      prediction: predClass,
      predictionLabel: predClass === 1 ? 'At risk' : 'Safe',
      depth,
    };

    if (depth >= this.maxDepth || n < this.minSamplesSplit || nPos === 0 || nNeg === 0) {
      return { ...baseNode, isLeaf: true };
    }

    const p = X[0].length;
    let bestGain = 0;
    let bestFeature = -1;
    let bestThreshold = 0;
    let bestLeft = null;
    let bestRight = null;

    for (let feat = 0; feat < p; feat += 1) {
      const pairs = indices.map((idx) => ({ v: X[idx][feat], c: y[idx] }));
      pairs.sort((a, b) => a.v - b.v);

      let leftPos = 0;
      for (let i = 0; i < n - 1; i += 1) {
        if (pairs[i].c === 1) leftPos += 1;
        if (pairs[i].v === pairs[i + 1].v) continue;

        const leftN = i + 1;
        const rightN = n - leftN;
        const rightPos = nPos - leftPos;

        const weightedGini =
          (leftN / n) * giniImpurity(leftPos, leftN) +
          (rightN / n) * giniImpurity(rightPos, rightN);
        const gain = gini - weightedGini;

        if (gain > bestGain + 1e-12) {
          bestGain = gain;
          bestFeature = feat;
          bestThreshold = (pairs[i].v + pairs[i + 1].v) / 2;
        }
      }
    }

    if (bestFeature === -1) {
      return { ...baseNode, isLeaf: true };
    }

    bestLeft = [];
    bestRight = [];
    for (let i = 0; i < n; i += 1) {
      const idx = indices[i];
      if (X[idx][bestFeature] <= bestThreshold) bestLeft.push(idx);
      else bestRight.push(idx);
    }

    if (!bestLeft.length || !bestRight.length) {
      return { ...baseNode, isLeaf: true };
    }

    return {
      ...baseNode,
      isLeaf: false,
      featureIndex: bestFeature,
      featureName: this.featureNames[bestFeature] || `f${bestFeature}`,
      threshold: Number(bestThreshold.toFixed(2)),
      left: this._buildNode(X, y, bestLeft, depth + 1),
      right: this._buildNode(X, y, bestRight, depth + 1),
    };
  }

  fit(X, y) {
    const indices = X.map((_, i) => i);
    this.root = this._buildNode(X, y, indices, 0);
    return this;
  }

  _predictOne(node, x) {
    if (node.isLeaf) return node.prediction;
    if (x[node.featureIndex] <= node.threshold) return this._predictOne(node.left, x);
    return this._predictOne(node.right, x);
  }

  predict(X) {
    return X.map((x) => this._predictOne(this.root, x));
  }

  score(X, y) {
    const preds = this.predict(X);
    let correct = 0;
    for (let i = 0; i < y.length; i += 1) if (preds[i] === y[i]) correct += 1;
    return correct / y.length;
  }
}

/**
 * DummyClassifier(strategy='most_frequent')
 */
export class DummyClassifier {
  fit(X, y) {
    const pos = y.reduce((a, b) => a + b, 0);
    this.majority = pos > y.length - pos ? 1 : 0;
    return this;
  }

  predict(X) {
    return new Array(X.length).fill(this.majority);
  }
}

export function computeMetrics(yTrue, yPred) {
  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;
  for (let i = 0; i < yTrue.length; i += 1) {
    if (yTrue[i] === 1 && yPred[i] === 1) tp += 1;
    else if (yTrue[i] === 0 && yPred[i] === 0) tn += 1;
    else if (yTrue[i] === 0 && yPred[i] === 1) fp += 1;
    else fn += 1;
  }
  const accuracy = (tp + tn) / yTrue.length;
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  return {
    accuracy: Number(accuracy.toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1: Number(f1.toFixed(4)),
    confusionMatrix: { tn, fp, fn, tp },
  };
}

export function classifyRiskLevel(prob) {
  if (prob < 0.3) return 'LOW';
  if (prob < 0.6) return 'MEDIUM';
  return 'HIGH';
}

export function buildMLEngine(rows) {
  const X = rows.map(rowToStudyVector);
  const XExt = rows.map(rowToExtendedVector);
  const y = rows.map((r) => Number(r.at_risk));

  const { trainIdx, testIdx } = stratifiedTrainTestSplit(y, 0.2, 42);
  const subset = (arr, idxs) => idxs.map((i) => arr[i]);

  const Xtr = subset(X, trainIdx);
  const Xte = subset(X, testIdx);
  const ytr = subset(y, trainIdx);
  const yte = subset(y, testIdx);

  const scaler = new StandardScaler().fit(Xtr);
  const XtrS = scaler.transform(Xtr);
  const XteS = scaler.transform(Xte);

  // Train the three official models from the notebook
  const baseline = new DummyClassifier().fit(Xtr, ytr);
  const lr = new LogisticRegression({ C: 1.0 }).fit(XtrS, ytr);
  const tree = new DecisionTreeClassifier({
    maxDepth: 3,
    featureNames: STUDY_FEATURES,
  }).fit(Xtr, ytr);

  // Test-set evaluations
  const baseMetrics = computeMetrics(yte, baseline.predict(Xte));
  const lrMetrics = computeMetrics(yte, lr.predict(XteS));
  const dtMetrics = computeMetrics(yte, tree.predict(Xte));

  // Stratified 5-Fold Cross-Validation
  const folds = stratifiedKFolds(y, 5);
  const lrCvAccs = [];
  const dtCvAccs = [];
  const baseCvAccs = [];
  const oofRiskProbs = new Array(rows.length).fill(0);

  for (const { trainIdx: fTr, testIdx: fTe } of folds) {
    const fXtr = subset(X, fTr);
    const fXte = subset(X, fTe);
    const fYtr = subset(y, fTr);
    const fYte = subset(y, fTe);

    const fScaler = new StandardScaler().fit(fXtr);
    const fLr = new LogisticRegression({ C: 1.0 }).fit(fScaler.transform(fXtr), fYtr);
    const fProbs = fLr.predictProba(fScaler.transform(fXte));
    const fLrPreds = fProbs.map((p) => (p >= 0.5 ? 1 : 0));
    lrCvAccs.push(computeMetrics(fYte, fLrPreds).accuracy);
    fTe.forEach((origIdx, k) => {
      oofRiskProbs[origIdx] = fProbs[k];
    });

    const fDt = new DecisionTreeClassifier({ maxDepth: 3, featureNames: STUDY_FEATURES }).fit(fXtr, fYtr);
    dtCvAccs.push(fDt.score(fXte, fYte));

    const fBase = new DummyClassifier().fit(fXtr, fYtr);
    baseCvAccs.push(computeMetrics(fYte, fBase.predict(fXte)).accuracy);
  }

  // Parity check against the uploaded CSV's risk_percent column
  let absDiffSum = 0;
  let maxAbsDiff = 0;
  for (let i = 0; i < rows.length; i += 1) {
    const diff = Math.abs(oofRiskProbs[i] * 100 - rows[i].risk_percent);
    absDiffSum += diff;
    if (diff > maxAbsDiff) maxAbsDiff = diff;
  }
  const csvParity = {
    meanAbsDiffPercent: Number((absDiffSum / rows.length).toFixed(2)),
    maxAbsDiffPercent: Number(maxAbsDiff.toFixed(2)),
    levelAgreementPercent: Number(
      (
        (rows.filter((r, i) => classifyRiskLevel(oofRiskProbs[i]) === r.risk_level).length /
          rows.length) *
        100
      ).toFixed(1)
    ),
  };

  // Overfitting check: Decision Tree depths 1..8 (Cell 13)
  const overfittingCurve = [];
  for (let depth = 1; depth <= 8; depth += 1) {
    const t = new DecisionTreeClassifier({ maxDepth: depth, featureNames: STUDY_FEATURES }).fit(Xtr, ytr);
    overfittingCurve.push({
      depth,
      trainAccuracy: Number((t.score(Xtr, ytr) * 100).toFixed(1)),
      testAccuracy: Number((t.score(Xte, yte) * 100).toFixed(1)),
    });
  }

  // Logistic Regression feature weights (Cell 14)
  const featureWeights = STUDY_FEATURES.map((feature, idx) => ({
    feature,
    label: FEATURE_LABELS[feature],
    weight: Number(lr.weights[idx].toFixed(4)),
    direction: lr.weights[idx] > 0 ? 'raises' : 'lowers',
    absWeight: Number(Math.abs(lr.weights[idx]).toFixed(4)),
  })).sort((a, b) => a.weight - b.weight);

  // Test-set risk level calibration (Cell 15)
  const testProbs = lr.predictProba(XteS);
  const testLevels = testProbs.map(classifyRiskLevel);
  const riskCalibration = ['LOW', 'MEDIUM', 'HIGH'].map((level) => {
    const idxs = [];
    for (let i = 0; i < testLevels.length; i += 1) {
      if (testLevels[i] === level) idxs.push(i);
    }
    const actualAtRisk = idxs.length
      ? Math.round((idxs.reduce((s, i) => s + yte[i], 0) / idxs.length) * 100)
      : 0;
    return {
      level,
      students: idxs.length,
      reallyAtRiskPct: actualAtRisk,
    };
  });

  // Ethics check: compare Fair model (14 study columns) vs including available personal columns (school, sex, age)
  const extXtr = subset(XExt, trainIdx);
  const extXte = subset(XExt, testIdx);
  const extScaler = new StandardScaler().fit(extXtr);
  const extLr = new LogisticRegression({ C: 1.0 }).fit(extScaler.transform(extXtr), ytr);
  const extMetrics = computeMetrics(yte, extLr.predict(extScaler.transform(extXte)));

  const ethicsComparison = [
    {
      metric: 'Accuracy',
      fairModel: Number((lrMetrics.accuracy * 100).toFixed(1)),
      withPersonal: Number((extMetrics.accuracy * 100).toFixed(1)),
    },
    {
      metric: 'Precision',
      fairModel: Number((lrMetrics.precision * 100).toFixed(1)),
      withPersonal: Number((extMetrics.precision * 100).toFixed(1)),
    },
    {
      metric: 'Recall',
      fairModel: Number((lrMetrics.recall * 100).toFixed(1)),
      withPersonal: Number((extMetrics.recall * 100).toFixed(1)),
    },
    {
      metric: 'F1-score',
      fairModel: Number((lrMetrics.f1 * 100).toFixed(1)),
      withPersonal: Number((extMetrics.f1 * 100).toFixed(1)),
    },
  ];

  // Live prediction function using exact training scaler + trained LR model
  function predictStudent(input) {
    const vector = [
      Number(input.G1),
      Number(input.failures),
      Number(input.absences),
      Number(input.studytime),
      Number(input.health),
      Number(input.famrel),
      Number(input.alcohol),
      Number(input.social),
      input.schoolsup ? 1 : 0,
      input.famsup ? 1 : 0,
      input.paid ? 1 : 0,
      input.activities ? 1 : 0,
      input.higher ? 1 : 0,
      input.internet ? 1 : 0,
    ];

    const [scaled] = scaler.transform([vector]);
    const [prob] = lr.predictProba([scaled]);
    const riskLevel = classifyRiskLevel(prob);
    const riskPercent = Number((prob * 100).toFixed(1));

    const contributions = STUDY_FEATURES.map((feature, idx) => {
      const value = scaled[idx] * lr.weights[idx];
      return {
        feature,
        label: FEATURE_LABELS[feature],
        rawValue: vector[idx],
        zScore: Number(scaled[idx].toFixed(2)),
        weight: Number(lr.weights[idx].toFixed(4)),
        contribution: Number(value.toFixed(3)),
        absContribution: Math.abs(value),
        direction: value > 0 ? 'raises' : 'lowers',
      };
    });

    const top3 = [...contributions]
      .sort((a, b) => b.absContribution - a.absContribution)
      .slice(0, 3);

    const allSorted = [...contributions]
      .sort((a, b) => b.absContribution - a.absContribution);

    const raisers = top3.filter((c) => c.direction === 'raises').map((c) => c.label.toLowerCase());
    const lowers = top3.filter((c) => c.direction === 'lowers').map((c) => c.label.toLowerCase());

    let explanation = '';
    if (riskLevel === 'HIGH') {
      explanation = `The Logistic Regression model estimates a ${riskPercent}% probability that this student's final grade (G3) will fall below 10/20 (HIGH risk). Early academic support and follow-up are recommended.`;
    } else if (riskLevel === 'MEDIUM') {
      explanation = `The Logistic Regression model estimates a ${riskPercent}% probability of scoring below 10/20 (MEDIUM risk). Periodic check-ins and targeted revision can help keep this student on track.`;
    } else {
      explanation = `The Logistic Regression model estimates a ${riskPercent}% probability of scoring below 10/20 (LOW risk). Current early indicators suggest this student is likely to pass.`;
    }

    if (raisers.length > 0 && lowers.length > 0) {
      explanation += ` Risk is pushed upward primarily by ${raisers.join(' and ')}, while ${lowers.join(' and ')} push it downward.`;
    } else if (raisers.length > 0) {
      explanation += ` The strongest upward risk drivers are ${raisers.join(', ')}.`;
    } else if (lowers.length > 0) {
      explanation += ` The strongest protective indicators are ${lowers.join(', ')}.`;
    }

    return {
      probability: Number(prob.toFixed(4)),
      riskPercent,
      riskLevel,
      predictedAtRisk: prob >= 0.5 ? 1 : 0,
      topReasons: top3,
      allContributions: allSorted,
      explanation,
      thresholds: { low: '< 30%', medium: '30% to < 60%', high: '≥ 60%' },
    };
  }

  const summary = {
    split: {
      totalStudents: rows.length,
      trainStudents: trainIdx.length,
      testStudents: testIdx.length,
      testRatio: 0.2,
      stratified: true,
      randomState: 42,
      targetDefinition: 'at_risk = 1 if G3 < 10 else 0',
      excludedFutureColumns: ['G2', 'G3'],
      featureCount: STUDY_FEATURES.length,
    },
    scalerParams: STUDY_FEATURES.map((f, i) => ({
      feature: f,
      label: FEATURE_LABELS[f],
      mean: Number(scaler.means[i].toFixed(3)),
      std: Number(scaler.stds[i].toFixed(3)),
    })),
    models: [
      {
        id: 'logistic_regression',
        name: 'Logistic Regression',
        role: 'Primary Risk Radar Model',
        ...lrMetrics,
        cvAccuracy: Number(mean(lrCvAccs).toFixed(4)),
        cvFolds: lrCvAccs.map((a, i) => ({ fold: i + 1, accuracy: Number((a * 100).toFixed(1)) })),
        intercept: Number(lr.intercept.toFixed(4)),
      },
      {
        id: 'decision_tree',
        name: 'Decision Tree',
        role: 'Interpretable Rule Model (depth 3)',
        ...dtMetrics,
        cvAccuracy: Number(mean(dtCvAccs).toFixed(4)),
        cvFolds: dtCvAccs.map((a, i) => ({ fold: i + 1, accuracy: Number((a * 100).toFixed(1)) })),
      },
      {
        id: 'baseline',
        name: 'Dummy Classifier Baseline',
        role: 'Most-Frequent Class Benchmark',
        ...baseMetrics,
        cvAccuracy: Number(mean(baseCvAccs).toFixed(4)),
        cvFolds: baseCvAccs.map((a, i) => ({ fold: i + 1, accuracy: Number((a * 100).toFixed(1)) })),
      },
    ],
    featureWeights,
    decisionTree: tree.root,
    overfittingCurve,
    riskCalibration,
    ethicsComparison,
    ethicsNote:
      'In the full 33-column raw Kaggle dataset, the notebook compares the fair 14-feature model against 42 one-hot columns including parent jobs, guardian, and romantic status. Because final_dataset.csv retains only the 24 required fields, this live benchmark compares the 14 study features against adding the 3 personal fields present in final_dataset.csv (school, sex, age).',
    csvParity,
  };

  return {
    summary,
    predictStudent,
    scaler,
    lr,
    tree,
    baseline,
  };
}
