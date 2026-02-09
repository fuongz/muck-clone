import { useThree } from "@react-three/fiber";
import { useCallback, useMemo } from "react";
import { Frustum, Matrix4, Vector3 } from "three";

interface UseFrustumCullingOptions {
	/**
	 * Maximum render distance from camera (in units)
	 * Objects beyond this distance won't be rendered
	 */
	maxDistance?: number;
	/**
	 * Whether to use true frustum culling (checks if object is in camera view)
	 * If false, only uses distance-based culling
	 */
	useFrustumCheck?: boolean;
}

interface CullingResult {
	/** Whether the object should be rendered */
	shouldRender: boolean;
	/** Distance from camera to object */
	distance: number;
}

/**
 * Hook for frustum culling objects based on camera position and view frustum
 *
 * @example
 * const { shouldRenderObject } = useFrustumCulling({ maxDistance: 100 });
 *
 * if (shouldRenderObject(enemyPosition).shouldRender) {
 *   return <Enemy />;
 * }
 */
export function useFrustumCulling(options: UseFrustumCullingOptions = {}) {
	const { maxDistance = 100, useFrustumCheck = true } = options;
	const { camera } = useThree();

	// Create frustum and matrix for frustum culling
	const frustum = useMemo(() => new Frustum(), []);
	const projectionMatrix = useMemo(() => new Matrix4(), []);

	/**
	 * Check if an object at the given position should be rendered
	 */
	const shouldRenderObject = useCallback(
		(objectPosition: Vector3, objectRadius = 0): CullingResult => {
			// Calculate distance from camera
			const distance = camera.position.distanceTo(objectPosition);

			// Distance-based culling
			if (distance > maxDistance) {
				return { shouldRender: false, distance };
			}

			// Frustum culling (checks if object is in camera view)
			if (useFrustumCheck) {
				// Update frustum from camera's projection matrix
				projectionMatrix.multiplyMatrices(
					camera.projectionMatrix,
					camera.matrixWorldInverse,
				);
				frustum.setFromProjectionMatrix(projectionMatrix);

				// Check if object position is in frustum
				// Add a small buffer (objectRadius) for objects with size
				const inFrustum = frustum.containsPoint(objectPosition);

				// For objects with radius, also check if sphere intersects frustum
				if (!inFrustum && objectRadius > 0) {
					// Check sphere intersection
					const distanceToPlanes = frustum.planes.map((plane) =>
						plane.distanceToPoint(objectPosition),
					);
					const sphereIntersectsFrustum = distanceToPlanes.some(
						(dist) => dist > -objectRadius,
					);

					if (!sphereIntersectsFrustum) {
						return { shouldRender: false, distance };
					}
				} else if (!inFrustum) {
					return { shouldRender: false, distance };
				}
			}

			return { shouldRender: true, distance };
		},
		[camera, maxDistance, useFrustumCheck, frustum, projectionMatrix],
	);

	/**
	 * Batch check multiple objects for culling
	 * Returns array of objects that should be rendered
	 */
	const filterVisibleObjects = useCallback(
		<T extends { position: Vector3; radius?: number }>(
			objects: T[],
		): T[] => {
			return objects.filter((obj) =>
				shouldRenderObject(obj.position, obj.radius).shouldRender,
			);
		},
		[shouldRenderObject],
	);

	/**
	 * Get LOD (Level of Detail) level based on distance
	 * Returns 0 (highest detail) to 2 (lowest detail)
	 */
	const getLODLevel = useCallback(
		(objectPosition: Vector3): number => {
			const distance = camera.position.distanceTo(objectPosition);

			if (distance < maxDistance * 0.3) return 0; // Close: high detail
			if (distance < maxDistance * 0.6) return 1; // Medium: medium detail
			return 2; // Far: low detail
		},
		[camera, maxDistance],
	);

	return {
		shouldRenderObject,
		filterVisibleObjects,
		getLODLevel,
	};
}
