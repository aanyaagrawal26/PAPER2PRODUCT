import type { ResearchPaper, Algorithm, Dataset, Metric } from '@/types';

const PAPER_ID = 'sample-resnet-2016';

const residualBlockAlgorithm: Algorithm = {
  id: 'algo-residual-block',
  name: 'Residual Block',
  description:
    'A building block that learns residual mappings F(x) rather than unreferenced mappings H(x). ' +
    'The original input x is added to the block output via a shortcut (identity) connection, ' +
    'forming H(x) = F(x) + x. This formulation makes optimisation easier because the network ' +
    'only needs to push residual deviations toward zero.',
  complexity: 'O(n) per layer where n is the number of feature-map elements',
  pseudocode: [
    'function ResidualBlock(x, filters, stride):',
    '    shortcut = x',
    '    y = Conv2D(filters, kernel=3, stride=stride, padding=same)(x)',
    '    y = BatchNorm()(y)',
    '    y = ReLU()(y)',
    '    y = Conv2D(filters, kernel=3, stride=1, padding=same)(y)',
    '    y = BatchNorm()(y)',
    '    if shape(shortcut) != shape(y):',
    '        shortcut = Conv2D(filters, kernel=1, stride=stride)(shortcut)',
    '        shortcut = BatchNorm()(shortcut)',
    '    return ReLU()(y + shortcut)',
  ],
  paperId: PAPER_ID,
};

const skipConnectionAlgorithm: Algorithm = {
  id: 'algo-skip-connection',
  name: 'Skip Connection (Identity Shortcut)',
  description:
    'An identity mapping that bypasses one or more layers. The shortcut adds the unmodified ' +
    'input directly to the output of the stacked layers, enabling gradients to flow back ' +
    'through the network without attenuation. When dimensions increase, a projection ' +
    'shortcut (1×1 convolution) aligns channel depth.',
  complexity: 'O(1) additional cost per shortcut (addition operation)',
  pseudocode: [
    'function IdentityShortcut(x, y):',
    '    # x: input tensor, y: output of stacked layers',
    '    if channels(x) == channels(y) and spatial(x) == spatial(y):',
    '        return x + y          # zero-cost identity',
    '    else:',
    '        x_proj = Conv2D(channels(y), kernel=1, stride=stride)(x)',
    '        x_proj = BatchNorm()(x_proj)',
    '        return x_proj + y     # projection shortcut',
  ],
  paperId: PAPER_ID,
};

const imagenetDataset: Dataset = {
  id: 'ds-imagenet',
  name: 'ImageNet (ILSVRC 2015)',
  description:
    'Large-scale visual recognition challenge dataset with 1.28 million training images, ' +
    '50 000 validation images, and 100 000 test images across 1 000 object categories.',
  size: '~138 GB (raw), 1.28M train / 50K val / 100K test images',
  paperId: PAPER_ID,
};

const cifarDataset: Dataset = {
  id: 'ds-cifar10',
  name: 'CIFAR-10',
  description:
    'Benchmark dataset of 60 000 colour images at 32×32 pixels across 10 classes, ' +
    'split into 50 000 training images and 10 000 test images. Used to validate ' +
    'residual network depth scaling behaviour.',
  size: '~170 MB, 50K train / 10K test images',
  paperId: PAPER_ID,
};

const top1Metric: Metric = {
  id: 'metric-top1',
  name: 'Top-1 Accuracy',
  value: '75.3',
  unit: '%',
  paperId: PAPER_ID,
  reproducedValue: '74.9',
  isDemo: true,
};

const top5Metric: Metric = {
  id: 'metric-top5',
  name: 'Top-5 Accuracy',
  value: '92.2',
  unit: '%',
  paperId: PAPER_ID,
  reproducedValue: '91.8',
  isDemo: true,
};

const errorRateMetric: Metric = {
  id: 'metric-error',
  name: 'Top-5 Error Rate',
  value: '3.57',
  unit: '%',
  paperId: PAPER_ID,
  reproducedValue: '4.10',
  isDemo: true,
};

export const samplePaper: ResearchPaper = {
  id: PAPER_ID,
  title: 'Deep Residual Learning for Image Recognition',
  authors: ['Kaiming He', 'Xiangyu Zhang', 'Shaoqing Ren', 'Jian Sun'],
  year: 2016,
  abstract:
    'Deeper neural networks are more difficult to train. We present a residual learning ' +
    'framework to ease the training of networks that are substantially deeper than those ' +
    'used previously. We explicitly reformulate the layers as learning residual functions ' +
    'with reference to the layer inputs, instead of learning unreferenced functions. We ' +
    'provide comprehensive empirical evidence showing that these residual networks are ' +
    'easier to optimise, and can gain accuracy from considerably increased depth. On the ' +
    'ImageNet dataset we evaluate residual nets with a depth of up to 152 layers—8× deeper ' +
    'than VGG nets but still having lower complexity. An ensemble of these residual nets ' +
    'achieves 3.57% error on the ImageNet test set. This result won the 1st place on the ' +
    'ILSVRC 2015 classification task.',
  domain: 'Computer Vision / Deep Learning',
  problemStatement:
    'Training very deep neural networks degrades performance due to the vanishing gradient ' +
    'problem. As depth increases, accuracy saturates and then degrades rapidly, even when ' +
    'overfitting is not the cause.',
  methodology:
    'The authors propose Residual Networks (ResNets), which learn residual mappings ' +
    'F(x) := H(x) − x instead of directly fitting a desired underlying mapping H(x). ' +
    'Shortcut connections perform identity mappings and their outputs are added to the ' +
    'stacked-layer outputs. Training uses SGD with momentum, batch normalisation, weight ' +
    'decay 0.0001, and learning-rate warm-up.',
  contributions: [
    'Introduction of residual learning framework with identity shortcut connections',
    'Empirical demonstration that very deep networks (up to 1202 layers) are trainable',
    'State-of-the-art results on ImageNet ILSVRC 2015 (3.57% top-5 error)',
    'State-of-the-art results on CIFAR-10 with 110-layer network',
    'Victory in COCO 2015 object detection and segmentation competitions',
    'Open-source release of models enabling community reproduction',
  ],
  limitations: [
    'Increased memory footprint due to storing skip-connection activations',
    'Architecture search for optimal block structure is not automated',
    'Bottleneck design for deeper networks adds architectural complexity',
    'Performance sensitive to batch normalisation hyperparameters',
    'Reproduced results may vary depending on hardware and framework implementation',
  ],
  algorithms: [residualBlockAlgorithm, skipConnectionAlgorithm],
  datasets: [imagenetDataset, cifarDataset],
  metrics: [top1Metric, top5Metric, errorRateMetric],
  rawText: '',
  fileName: 'deep_residual_learning.pdf',
  uploadedAt: new Date('2024-01-15T10:00:00Z').toISOString(),
  status: 'ready',
};
