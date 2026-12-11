
export enum ArmorStyle {
  GOTHIC = 'Gothic Plate',
  MILANESE = 'Milanese Plate',
  SAMURAI = 'Samurai (Yoroi)',
  LAMELLAR = 'Lamellar',
  SCALEMAIL = 'Scalemail',
  BRIGANDINE = 'Brigandine',
  FANTASY = 'Fantasy Hybrid'
}

export enum MaterialGauge {
  G22 = 22,
  G24 = 24,
  G26 = 26,
  G28 = 28
}

export enum LayoutView {
  ELEVATION = 'ELEVATION',
  PROFILE = 'PROFILE',
  PATTERN = 'PATTERN',
  GHOST = 'GHOST_WIRE'
}

export interface AnatomicalNodes {
  nose: { x: number, y: number };
  head: { x: number, y: number };
  neck_base: { x: number, y: number };
  withers: { x: number, y: number };
  elbow: { x: number, y: number };
  chest_deep: { x: number, y: number };
  flank_tuck: { x: number, y: number };
  stifle: { x: number, y: number };
  hock: { x: number, y: number };
  rump: { x: number, y: number };
  tail_base: { x: number, y: number };
}

export interface FabricationSettings {
  seamLap: number;
  hemWidth: number;
  beadRadius: number;
  showGrid: boolean;
  materialType: 'Steel' | 'Aluminum' | 'Titanium';
}

export interface PetMeasurements {
  neckCircumference: number;
  chestGirth: number;
  backLength: number;
  legLength: number;
  weight: number;
  species: 'dog' | 'cat';
  breed: string;
}

export interface ArmorPart {
  id: string;
  name: string;
  group: 'front' | 'back' | 'head' | 'neck';
  description: string;
  fabNotes: string[];
}

export interface ProjectState {
  id: string;
  petName: string;
  measurements: PetMeasurements;
  style: ArmorStyle;
  gauge: MaterialGauge;
  activePartId: string;
  activeView: LayoutView;
  settings: FabricationSettings;
  photoUrl?: string;
  analysisResults?: string;
  anatomicalNodes?: AnatomicalNodes;
  fabricationAdvice?: string;
}
