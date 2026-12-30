// Arka planda ağ sadeleştirme (meshoptimizer, MIT): ana iş parçacığı hiç beklemez
import { MeshoptSimplifier as S } from '../vendor/meshopt_simplifier.js';
onmessage = async e => { const { id, P, I, k, err } = e.data; await S.ready; let r = I; try { [r] = S.simplify(I, P, 3, Math.max(3, Math.floor(I.length / 3 * k) * 3), err, ['LockBorder']); if (r.length > I.length * .75) [r] = S.simplify(I, P, 3, Math.max(3, Math.floor(I.length / 3 * k) * 3), err * 2, []); } catch { } const o = new Uint32Array(r); postMessage({ id, I: o }, [o.buffer]); };
