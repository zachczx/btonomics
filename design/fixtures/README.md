# Fixture renders

The 3D models behind `src/images/fixtures/`: the living room fan and a track light, modelled from the owner's photos. They are path-traced here once; the site only ships the resulting images and video.

`three` is not a dependency of the site. To render again, copy this folder somewhere outside the repo, then:

```bash
npm init -y && npm i three@0.170.0 three-gpu-pathtracer@0.0.23 three-mesh-bvh@0.7.8
mkdir frames && node serve.mjs "$PWD" &
node render.mjs 9600 'spot==m=spot&tone=white&s=600&d=3&t=0'    # t is the tilt in degrees, tone is white or black
node render.mjs 9600 'fan==m=fan&s=160&d=1.5&frames=144'   # one fifth of a turn, so it loops
```

It drives the installed Chrome (the path is in `render.mjs`) and needs a real GPU. The first frame takes up to a minute while the shader compiles. `s` is samples and `d` is pixel density.

The fan frames are placed on white and encoded with ffmpeg at 60 frames a second. White disappears when the page multiplies the video into the band.
