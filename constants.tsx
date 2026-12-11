
import { ArmorStyle, ArmorPart } from './types';

export const FAB_COLORS = {
  CUT: '#22c55e',    // Green (Cut lines)
  HEM: '#f97316',    // Orange (Safety/Fold edges)
  BEAD: '#06b6d4',   // Cyan (Structural fluting/stiffening)
  CRIMP: '#d946ef',  // Fuchsia (Articulation/crimp joints)
  STRETCH: '#facc15' // Yellow (Heat/Stretch zones)
};

export const FELINE_DRAWING_STEPS = [
  { step: '01', title: 'OVOID FOUNDATIONS', desc: 'Sketch primary volumes: Cranium (circle), Thorax (large oval), and Pelvis (smaller circle).' },
  { step: '02', title: 'AXIAL CURVATURE', desc: 'Establish the "S" curve of the spine from the atlas vertebra to the coccyx base.' },
  { step: '03', title: 'SCAPULAR ANGLE', desc: 'Position the shoulder blade (scapula) at a 45-degree angle relative to the spine for mobility.' },
  { step: '04', title: 'FORELIMB STANCE', desc: 'Align the humerus and radius/ulna. Ensure the elbow sits level with the lower rib cage.' },
  { step: '05', title: 'PELVIC ARCHITECTURE', desc: 'Define the rear drive-train starting from the iliac crest through the femur.' },
  { step: '06', title: 'TARSAL HINGE', desc: 'Mark the high-pivot point of the feline ankle (hock) to allow for armor articulation.' },
  { step: '07', title: 'CERVICAL JUNCTION', desc: 'Bridge the head to thorax with a muscular neck cone to support heavy crinet plates.' },
  { step: '08', title: 'MUSCULAR CONTOURING', desc: 'Draw surface topography lines following the muscle wrap of the flank and hindquarters.' },
  { step: '09', title: 'DIGITAL TERMINATION', desc: 'Define weight-bearing paw pads and retractile digit zones for sabaton fitment.' },
  { step: '10', title: 'SHELL PROJECTION', desc: 'Offset the biological outline by 0.25" to account for fur volume before drafting metal edges.' }
];

export const ARMOR_PARTS: ArmorPart[] = [
  { 
    id: 'HD-03', 
    name: 'SHAFFRON (HEADPIECE)', 
    group: 'head', 
    description: 'Rigid cranial protection with ocular clearance.',
    fabNotes: ['Shrink forehead domes', 'Deburr eye holes extensively', 'Fit internal foam spacer']
  },
  { 
    id: 'NK-02A', 
    name: 'CRINET (NECK GUARD)', 
    group: 'neck', 
    description: 'Articulated plates protecting the cervical vertebrae.',
    fabNotes: ['5-plate articulation recommended', 'Use 1/8" copper rivets', 'Polish inner edges to mirror']
  },
  { 
    id: 'FR-01A', 
    name: 'BREASTPLATE (CUIRASS)', 
    group: 'front', 
    description: 'Primary chest protection with expansion joints.',
    fabNotes: ['Form over a 4" radius stake', 'Ensure 1/4" open hem on armholes', 'Bead central rib for rigidity']
  },
  { 
    id: 'SH-04L/R', 
    name: 'PAULDRONS (SHOULDERS)', 
    group: 'front', 
    description: 'Overlapping lames for shoulder mobility.',
    fabNotes: ['Left/Right mirrored pairs', 'Sliding rivets for abduction', 'Tipping roll on top edge']
  },
  { 
    id: 'FL-05', 
    name: 'FLANCHARDS (FLANK)', 
    group: 'back', 
    description: 'Side protection extending from cuirass to rump.',
    fabNotes: ['Curved flare for leg clearance', 'Wired edge for stiffness', 'Emboss style-specific motifs']
  },
  { 
    id: 'BK-01B', 
    name: 'CROUPIERE (RUMP)', 
    group: 'back', 
    description: 'Flared rear protection for the hindquarters.',
    fabNotes: ['Flaring roll at rear edge', 'Sliding rivet tracks for hip flex', 'Tipping roll on top edge']
  },
  { 
    id: 'SB-06', 
    name: 'SABATONS (PAW GUARDS)', 
    group: 'front', 
    description: 'Articulated toe-caps for extremity protection.',
    fabNotes: ['Minimum 3-lame articulation', 'Leather strap attachment points', 'High-polish finish']
  }
];

export interface StyleVisualSpecs {
  lineStyle: 'sharp' | 'curved' | 'segmented';
  detailDensity: number;
  accentColor: string;
  renderFeatures: string[];
}

export const ARMOR_STYLE_DATA: Record<ArmorStyle, any> = {
  [ArmorStyle.GOTHIC]: {
    description: 'Late medieval style with fluted surfaces and sharp points for maximum structural rigidity.',
    complexity: 'Expert',
    protection: 'High (Rigid)',
    features: ['Longitudinal Fluting', 'Pointed Sabatons', 'Reinforced Ridges'],
    visuals: { lineStyle: 'sharp', detailDensity: 0.8, accentColor: '#818cf8', renderFeatures: ['fluting', 'points'] }
  },
  [ArmorStyle.MILANESE]: {
    description: 'Rounded, globose shapes and asymmetrical defenses designed to glance off impacts.',
    complexity: 'High',
    protection: 'Maximum (Structural)',
    features: ['Globose Cuirass', 'Asymmetric Pauldrons', 'Rounded Hems'],
    visuals: { lineStyle: 'curved', detailDensity: 0.4, accentColor: '#4f46e5', renderFeatures: ['rounded', 'asymmetry'] }
  },
  [ArmorStyle.SAMURAI]: {
    description: 'Laced lamellar construction (kozane) offering extreme flexibility and ventilation.',
    complexity: 'High',
    protection: 'High (Flex)',
    features: ['Lacing Grids', 'Rectangular Sode', 'Silk Cord Accents'],
    visuals: { lineStyle: 'segmented', detailDensity: 0.9, accentColor: '#ef4444', renderFeatures: ['lacing', 'segmentation'] }
  },
  [ArmorStyle.BRIGANDINE]: {
    description: 'Small internal plates riveted to heavy fabric. Durable and comfortable for agile pets.',
    complexity: 'Medium',
    protection: 'Medium (Layered)',
    features: ['Rivet Clusters', 'Overlapping Scales', 'Textured Surface'],
    visuals: { lineStyle: 'segmented', detailDensity: 0.6, accentColor: '#fb923c', renderFeatures: ['rivets'] }
  },
  [ArmorStyle.LAMELLAR]: {
    description: 'Interlocking rectangular plates laced in horizontal rows. Simple but effective.',
    complexity: 'Medium',
    protection: 'Medium',
    features: ['Row Lacing', 'Scale Overlap'],
    visuals: { lineStyle: 'segmented', detailDensity: 1.0, accentColor: '#facc15', renderFeatures: ['segmentation'] }
  },
  [ArmorStyle.SCALEMAIL]: {
    description: 'Individual overlapping scales resembling fish skin. High mobility.',
    complexity: 'Low-Medium',
    protection: 'Medium',
    features: ['Rounded Scales', 'Dragonskin Aesthetic'],
    visuals: { lineStyle: 'curved', detailDensity: 1.2, accentColor: '#22c55e', renderFeatures: ['scales'] }
  },
  [ArmorStyle.FANTASY]: {
    description: 'Polyhedral facets and neon-lit seams. Speculative high-tech hybrid.',
    complexity: 'Variable',
    protection: 'Extreme',
    features: ['Geometric Faceting', 'Neon Beading', 'Aggressive Angles'],
    visuals: { lineStyle: 'sharp', detailDensity: 0.5, accentColor: '#a855f7', renderFeatures: ['facets', 'neon'] }
  }
};

export const FABRICATION_RULES = {
  minBendRadius: (gauge: number) => (30 - gauge) * 0.5,
  seamAllowance: (gauge: number) => 0.25 + (0.02 * (30 - gauge)),
  kFactor: 0.44
};
