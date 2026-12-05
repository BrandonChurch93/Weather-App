// Named settings of the sky.

// STAND-IN sky. The planned sky is the air model of kit/03-METHOD.md part 4 with the true sun.
// Until it exists the sun stands where kit/spec/DATA.md section 5 puts it at the moment.
export const SKY_STANDIN = {
  sunAzDeg: 294, sunAltDeg: 7.5, altDegPerMinute: -0.186,
  sunCol: [3.4, 1.55, 0.62], zenith: [0.004, 0.009, 0.05], mid: [0.01, 0.026, 0.13],
  horizonSun: [1.0, 0.33, 0.2], horizonFar: [0.035, 0.045, 0.15],
  cloudSun: [0.55, 0.17, 0.22], cloudFar: [0.02, 0.022, 0.07],
  zenithLight: [0.04, 0.06, 0.17], horizonLight: [0.14, 0.09, 0.15], seaUp: [0.012, 0.016, 0.04],
  exposure: 0.8,
};
