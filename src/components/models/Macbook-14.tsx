import { useGLTF } from "@react-three/drei";
import MacbookBase from "./MacbookBase";

const MODEL_PATH = "/models/macbook-14-transformed.glb";

const Macbook14 = ({ color }: { color: string }) => (
  <MacbookBase path={MODEL_PATH} color={color} scale={0.119} />
);

useGLTF.preload(MODEL_PATH);

export default Macbook14;
