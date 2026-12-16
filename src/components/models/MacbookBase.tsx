import { useEffect, useMemo } from "react";
import { Center, useGLTF, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import {
  Color,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
} from "three";

// Names of the plain aluminium materials inside the .glb files.
// Keys, screen, ports and logos use other materials and keep their own colour.
const BODY_MATERIALS = [
  "lmWQsEjxpsebDlK",
  "iyDJFXmHelnMTbD",
  "CRQixVLpahJzhJc",
  "LpqXZqhaGCeSzdu",
];

// The display. Its built-in picture is low resolution, so a sharp one replaces it.
const SCREEN_MATERIAL = "sfCQkHOWyrsLmor";
const SCREEN_IMAGE = "/screen.png";

// The lid's outline, measured from the model (both sizes share it). Its real metal
// edge is too thin to see from the front, so a slim rim is drawn along it.
const LID = {
  tilt: 0.34836, // how far the lid leans back, in radians
  halfWidth: 17.76,
  bottom: 4.6,
  top: 28.53,
  depth: -11.92, // just in front of the glass
  radius: 1,
};
const RIM_WIDTH = 0.2;

const createLidRim = () => {
  const { halfWidth: x, bottom, top, radius: r } = LID;
  const inX = x - RIM_WIDTH;
  const inTop = top - RIM_WIDTH;
  const inR = r - RIM_WIDTH;

  // Up the left side, across the top, down the right, then back along the inside.
  const shape = new Shape();
  shape.moveTo(-x, bottom);
  shape.lineTo(-x, top - r);
  shape.absarc(-x + r, top - r, r, Math.PI, Math.PI / 2, true);
  shape.lineTo(x - r, top);
  shape.absarc(x - r, top - r, r, Math.PI / 2, 0, true);
  shape.lineTo(x, bottom);
  shape.lineTo(inX, bottom);
  shape.lineTo(inX, top - r);
  shape.absarc(x - r, top - r, inR, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, inTop);
  shape.absarc(-x + r, top - r, inR, Math.PI / 2, Math.PI, false);
  shape.lineTo(-inX, bottom);

  const geometry = new ShapeGeometry(shape, 24);
  geometry.translate(0, 0, LID.depth);
  geometry.rotateX(-LID.tilt);

  return new Mesh(geometry, new MeshBasicMaterial({ toneMapped: false }));
};

const WHITE = new Color("white");

type MacbookBaseProps = {
  path: string;
  color: string;
  scale: number;
};

// Shared by Macbook-14 and Macbook-16: loads the file, colours the body, sizes it.
const MacbookBase = ({ path, color, scale }: MacbookBaseProps) => {
  const { scene } = useGLTF(path);
  const screenImage = useTexture(SCREEN_IMAGE);

  // Shrink the laptop on narrow screens so it never runs off the sides, even
  // when turned. Height needs no handling: the camera already scales with it.
  const fit = useThree((state) => Math.min(1, state.viewport.width / 9));

  // Work on a copy, so recolouring never touches the cached original.
  const { model, bodyMaterials, rimMaterial } = useMemo(() => {
    const model = scene.clone(true);
    const bodyMaterials: MeshStandardMaterial[] = [];

    const screenTexture = screenImage.clone();
    screenTexture.colorSpace = SRGBColorSpace;
    screenTexture.anisotropy = 8; // keeps it sharp when seen at an angle
    const screenMaterial = new MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false,
    });

    model.traverse((child) => {
      if (child instanceof Mesh && child.material.name === SCREEN_MATERIAL) {
        child.material = screenMaterial;
        return;
      }

      if (
        child instanceof Mesh &&
        child.material instanceof MeshStandardMaterial &&
        BODY_MATERIALS.includes(child.material.name)
      ) {
        child.material = child.material.clone();
        bodyMaterials.push(child.material);
      }
    });

    const rim = createLidRim();
    model.add(rim);

    return { model, bodyMaterials, rimMaterial: rim.material };
  }, [scene, screenImage]);

  useEffect(() => {
    bodyMaterials.forEach((material) => material.color.set(color));
    // A lighter shade of the body, so the edge stands out even on black.
    rimMaterial.color.set(color).lerp(WHITE, 0.12);
  }, [bodyMaterials, rimMaterial, color]);

  return (
    <group position={[0, 0.25, 0]} scale={fit}>
      <Center cacheKey={scale}>
        <primitive object={model} scale={scale} />
      </Center>
    </group>
  );
};

useTexture.preload(SCREEN_IMAGE);

export default MacbookBase;
