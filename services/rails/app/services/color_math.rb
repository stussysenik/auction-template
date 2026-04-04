# Perceptually uniform color space conversion utilities.
#
# CIELAB (L*a*b*) is a color space designed so that a given numerical
# change corresponds roughly to the same perceived color difference.
# This makes it ideal for clustering artwork colors — Euclidean distance
# in CIELAB approximates human color perception far better than RGB.
#
# Pipeline: sRGB -> linearize -> XYZ (D65) -> CIELAB
# Reverse:  CIELAB -> XYZ (D65) -> linear RGB -> gamma-correct -> sRGB
class ColorMath
  # D65 illuminant reference white (standard daylight)
  # These values define "perfect white" under D65 lighting conditions.
  XN = 0.95047
  YN = 1.00000
  ZN = 1.08883

  # sRGB to CIELAB conversion pipeline
  # Input: [r, g, b] each 0-255 (standard 8-bit sRGB)
  # Output: [L*, a*, b*] where:
  #   L* = lightness (0 = black, 100 = white)
  #   a* = green(-) to red(+)
  #   b* = blue(-) to yellow(+)
  def self.rgb_to_lab(r, g, b)
    # 1. Linearize sRGB (remove gamma curve)
    #    sRGB uses a piecewise gamma function, not a simple power curve.
    r_lin = linearize(r / 255.0)
    g_lin = linearize(g / 255.0)
    b_lin = linearize(b / 255.0)

    # 2. sRGB to CIE XYZ (D65 illuminant)
    #    This 3x3 matrix is the official sRGB -> XYZ transform from IEC 61966-2-1.
    x = 0.4124564 * r_lin + 0.3575761 * g_lin + 0.1804375 * b_lin
    y = 0.2126729 * r_lin + 0.7151522 * g_lin + 0.0721750 * b_lin
    z = 0.0193339 * r_lin + 0.1191920 * g_lin + 0.9503041 * b_lin

    # 3. XYZ to CIELAB
    #    The f() function applies a cube-root with a linear segment near zero
    #    to avoid infinite slope at the origin.
    fx = f(x / XN)
    fy = f(y / YN)
    fz = f(z / ZN)

    l = 116.0 * fy - 16.0
    a = 500.0 * (fx - fy)
    b_val = 200.0 * (fy - fz)

    [l.round(4), a.round(4), b_val.round(4)]
  end

  # CIELAB to sRGB hex string (e.g. "#FF8800")
  # Reverses the pipeline: CIELAB -> XYZ -> linear RGB -> sRGB -> hex
  def self.lab_to_hex(l, a, b)
    # CIELAB to XYZ
    fy = (l + 16.0) / 116.0
    fx = a / 500.0 + fy
    fz = fy - b / 200.0

    x = XN * f_inv(fx)
    y = YN * f_inv(fy)
    z = ZN * f_inv(fz)

    # XYZ to linear RGB (inverse of the sRGB matrix)
    r_lin =  3.2404542 * x - 1.5371385 * y - 0.4985314 * z
    g_lin = -0.9692660 * x + 1.8760108 * y + 0.0415560 * z
    b_lin =  0.0556434 * x - 0.2040259 * y + 1.0572252 * z

    # Gamma-correct and clamp to 0-255
    r = delinearize(r_lin)
    g = delinearize(g_lin)
    b_val = delinearize(b_lin)

    format('#%02X%02X%02X', r, g, b_val)
  end

  private

  # sRGB gamma linearization (IEC 61966-2-1)
  # Below the threshold, the curve is linear; above, it's a power function.
  def self.linearize(v)
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055)**2.4
  end

  # Inverse: linear -> sRGB gamma, clamped to 0-255 integer
  def self.delinearize(v)
    c = v <= 0.0031308 ? 12.92 * v : 1.055 * (v**(1.0 / 2.4)) - 0.055
    [0, [255, (c * 255).round].min].max
  end

  # CIE constants for the f() piecewise function
  EPSILON = 216.0 / 24389.0  # (6/29)^3 — threshold for linear segment
  KAPPA = 24389.0 / 27.0     # (29/3)^3 — slope of linear segment

  # Forward CIE f function: cube root with linear extension near zero
  def self.f(t)
    t > EPSILON ? t**(1.0 / 3.0) : (KAPPA * t + 16.0) / 116.0
  end

  # Inverse CIE f function
  def self.f_inv(t)
    t3 = t**3
    t3 > EPSILON ? t3 : (116.0 * t - 16.0) / KAPPA
  end
end
