  const place = (parent, obj, p, rotY = 0) => { obj.position.copy(p); obj.rotation.y = rotY; parent.add(obj); return obj; };

  const ind = slices.ind, agr = slices.agr, props = new THREE.Group();

  const spot = (u, v, y = H + .01) => new THREE.Vector3((u + v) / 2, y, (v - u) / 2);
  const put = (obj, u, v, k = 1.15, rot = .15) => place(ind, obj, spot(u, v), rot).scale.setScalar(k);
  put(monitor(0), -2.2, -3.9); put(monitor(1), -.45, -4.3);
  put(circuitBoard(), 1.85, -3.75, 1.12); put(clothStack(), 3.75, -1.7, 1.05);
  put(laptop(), -3.45, -1.65, 1.18, .3); put(keyboard(), -.95, -2.35); put(deskMouse(), .35, -2.1);
  put(phone(), 1.2, -1.8, 1.15, .35); put(phoneBack(), 1.95, -.75, 1.15, .7);
  put(handheld(), -1.75, -.5, 1.12, .2); put(cpu(), .2, -1.0, 1.05);

  place(props, fish(1.0), inSlice('agr', .2675, 1.715, H + 0.01), deg(30));
  place(props, fish(0.82), inSlice('agr', .527, 1.781, H + 0.013), deg(26));
  place(props, shrimp(.6, 1), inSlice('agr', .79, 2.02, H + .004), .95);
  place(props, durian(), inSlice('agr', .36, 3.05));
  place(props, durianHalf(), inSlice('agr', .78, 3.24), deg(-45));
  const rice = place(props, ricePlant(), inSlice('agr', .09, 3.4));
  place(props, pod(3), inSlice('agr', .86, 2.6), deg(20));
  place(props, pod(8), inSlice('agr', .93, 2.9), deg(40));
  place(props, coffeeSack(), inSlice('agr', .55, 3.47));

  agr.add(props);

  const fuelGroup = new THREE.Group();
  fuelGroup.position.set(7.4, -0.3, 2.9);
  scene.add(fuelGroup);
  place(fuelGroup, barrel(), new THREE.Vector3(0, 0, 0));
  place(fuelGroup, coal(), new THREE.Vector3(0.9, 0, 0.1));
  place(fuelGroup, fuelPump(), new THREE.Vector3(1.6, 0, -0.9), Math.PI / 4);
