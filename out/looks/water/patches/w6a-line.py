p='/tmp/wt-36b/src/world/pipeline.ts'; s=open(p).read()
a="    discs.forEach((d, i) => bgMat.uniforms.uPlates.value[i].set(d[0], d[1], d[2], tops[i] ?? 0));\n"
b="""    { // LAB W6a (the water's): a plate marks the sea by how far its top stands over the water. Its disc is handed with its radius times that share (whole from half its thickness up, as at rest; nothing with its top at or under the plane; even between), so a plate that sinks takes its dark and its column off the water with it and no frame steps.
      const plates = frame.objects.filter((o) => STAND.plateParts.includes(o.part)).slice(0, WATER.platesMost);
      discs.forEach((d, i) => { const o = plates[i]; if (o) d[2] *= Math.min(Math.max((tops[i] ?? 0) / Math.max(0.5 * o.box[1] * o.at.scale[1], 1e-6), 0), 1); });
    }
"""
assert s.count(a)==1; s=s.replace(a,b+a)
a2="import { glassHere, plateDiscs, slushLies, standDepths } from './water/stand';"; assert s.count(a2)==1; s=s.replace(a2,"import { STAND, glassHere, plateDiscs, slushLies, standDepths } from './water/stand';")
open(p,'w').write(s)
