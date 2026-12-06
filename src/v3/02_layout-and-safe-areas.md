# Framed Layout, Orientation, and Window Positions

Every application uses a centered frame containing the visualization stage and shared interface.

In vertical presentation, the visualization occupies the full stage. The subtitle window is a centered foreground overlay and may cover part of the scene. Do not reserve an empty strip, split the visualization, or move all animation below the subtitle to avoid overlap.

In horizontal presentation, the visualization occupies the main column and the subtitle window is placed in a dedicated side column. It must not cover the visualization in this mode.

Both presentations must adapt to the available viewport and safe areas. Avoid document scrolling, clipped controls, or content outside the frame.

The generator owns frame geometry and orientation behavior. The scene renderer adapts its composition to the available space and preserves the proportions and legibility of important visual objects.
