import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { macbookColors, macbookSizes } from "../contants";
import ModelSwitcher from "./three/ModelSwitcher";
import StudioLights from "./three/StudioLights";

const ProductViewer = () => {
  const [color, setColor] = useState(macbookColors[0]);
  const [size, setSize] = useState(macbookSizes[1]);

  return (
    <section id="product-viewer">
      <h2>Take a closer look.</h2>

      <Canvas
        id="canvas"
        // near/far sit close around the laptop: a wide range makes thin edges flicker.
        camera={{ position: [0, 0, 18], fov: 23.5, near: 8, far: 40 }}
        // Draw at 2x even on standard screens, so thin edges stay smooth.
        dpr={2}
        style={{ touchAction: "pan-y" }}
      >
        <StudioLights />

        <Suspense fallback={null}>
          <ModelSwitcher size={size} color={color.value} />
        </Suspense>
      </Canvas>

      <div className="controls">
        <p className="info mb-3 text-center">
          MacBook Pro {size}" in {color.name}
        </p>

        <div className="flex-center gap-2">
          <div className="color-control">
            {macbookColors.map((option) => (
              <button
                key={option.name}
                type="button"
                aria-label={option.name}
                aria-pressed={option === color}
                className={option === color ? "active" : ""}
                style={{ backgroundColor: option.value }}
                onClick={() => setColor(option)}
              />
            ))}
          </div>

          <div className="size-control">
            {macbookSizes.map((option) => (
              <button
                key={option}
                type="button"
                aria-label={`${option} inch`}
                aria-pressed={option === size}
                className={option === size ? "active" : ""}
                onClick={() => setSize(option)}
              >
                {option}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductViewer;
