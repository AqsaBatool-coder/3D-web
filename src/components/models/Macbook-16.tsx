import { useGLTF } from "@react-three/drei";
import MacbookBase from "./MacbookBase";

const MODEL_PATH = "/models/macbook-16-transformed.glb";

const Macbook16 = ({ color }: { color: string }) => (
  <MacbookBase path={MODEL_PATH} color={color} scale={0.138} />
);

useGLTF.preload(MODEL_PATH);

export default Macbook16;
