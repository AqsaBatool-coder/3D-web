import { useRef } from "react";
import { Preload, PresentationControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { Group } from "three";
import Macbook14 from "../models/Macbook-14";
import Macbook16 from "../models/Macbook-16";

const EXIT_DURATION = 0.4;
const ENTER_DURATION = 0.7;
const OFFSET_DISTANCE = 3;

type ModelSwitcherProps = {
  size: string;
  color: string;
};


const ModelSwitcher = ({ size, color }: ModelSwitcherProps) => {
  const canvas = useThree((state) => state.gl.domElement);
  const smallMacbookRef = useRef<Group>(null);
  const largeMacbookRef = useRef<Group>(null);
  const previousSize = useRef(size);
  const timeline = useRef<gsap.core.Timeline>(null);

  const showLargeMacbook = size === "16";

  useGSAP(() => {
    const small = smallMacbookRef.current;
    const large = largeMacbookRef.current;
    if (!small || !large) return;

    const incoming = showLargeMacbook ? large : small;
    const outgoing = showLargeMacbook ? small : large;
    // The 14" lives on the left and the 16" on the right.
    const side = showLargeMacbook ? 1 : -1;

    // First load: just show the selected laptop, no animation.
    if (previousSize.current === size) {
      incoming.visible = true;
      outgoing.visible = false;
      return;
    }
    previousSize.current = size;

    timeline.current?.kill();
    const tl = gsap.timeline();
    timeline.current = tl;

    // 1. The current laptop slides away and fades out completely. Skipped when
    //    it is already gone, e.g. after a quick change of mind.
    if (outgoing.visible) {
      tl.to(outgoing.position, {
        x: -side * OFFSET_DISTANCE,
        duration: EXIT_DURATION,
        ease: "power2.in",
      })
        // Fading the whole canvas keeps the laptop solid. Fading its materials
        // would show the parts hidden inside it.
        .to(canvas, { opacity: 0, duration: EXIT_DURATION, ease: "power1.in" }, "<")
        .add(() => {
          outgoing.visible = false;
          incoming.visible = true;
        })
        .set(incoming.position, { x: side * OFFSET_DISTANCE });
    }

    // 2. Only then does the new one slide in.
    tl.to(incoming.position, {
      x: 0,
      duration: ENTER_DURATION,
      ease: "power3.out",
    }).to(canvas, { opacity: 1, duration: ENTER_DURATION, ease: "power2.out" }, "<");
  }, [size]);

  const controlsConfig = {
    snap: true,
    speed: 1,
    zoom: 1,
    // Tipped towards the viewer, so the keyboard shows.
    rotation: [0.29, 0, 0] as [number, number, number],
    // Limits the tilt so the laptop's corners stay inside the canvas.
    polar: [-0.44, 0.15] as [number, number],
    azimuth: [-Infinity, Infinity] as [number, number],
  };

  return (
    <>
      <PresentationControls {...controlsConfig} enabled={showLargeMacbook}>
        <group ref={largeMacbookRef}>
          <Macbook16 color={color} />
        </group>
      </PresentationControls>

      <PresentationControls {...controlsConfig} enabled={!showLargeMacbook}>
        <group ref={smallMacbookRef}>
          <Macbook14 color={color} />
        </group>
      </PresentationControls>

      {/* Readies the hidden laptop too, so the first switch doesn't stutter. */}
      <Preload all />
    </>
  );
};

export default ModelSwitcher;
