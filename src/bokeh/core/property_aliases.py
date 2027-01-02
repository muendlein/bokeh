#-----------------------------------------------------------------------------
# Copyright (c) Anaconda, Inc., and Bokeh Contributors.
# All rights reserved.
#
# The full license is in the file LICENSE.txt, distributed with this software.
#-----------------------------------------------------------------------------
""" Reusable common property type aliases.

"""

#-----------------------------------------------------------------------------
# Boilerplate
#-----------------------------------------------------------------------------
from __future__ import annotations

import logging # isort:skip
log = logging.getLogger(__name__)

#-----------------------------------------------------------------------------
# Imports
#-----------------------------------------------------------------------------

from collections.abc import Sequence, Set as AbstractSet
from typing import Literal, NotRequired, TypedDict

from . import enums
from .property.auto import Auto
from .property.container import (
    Dict,
    List,
    Seq,
    Set,
    Tuple,
)
from .property.either import Either
from .property.enum import Enum
from .property.numeric import NonNegative, Percent
from .property.primitive import Int, String
from .property.serialized import NotSerialized
from .property.string import Regex
from .property.struct import Optional, Struct
from .property.visual import Image

#-----------------------------------------------------------------------------
# Globals and constants
#-----------------------------------------------------------------------------

__all__ = (
    "Anchor",
    "AngleUnits",
    "AutoAnchor",
    "BorderRadius",
    "Borders",
    "CSSClass",
    "CSSVariable",
    "CoordinateUnits",
    "DataImage",
    "GridSpacing",
    "IconLike",
    "Padding",
    "Pixels",
    "SpatialUnits",
    "TextAnchor",
    "TracksSizing",
)

#-----------------------------------------------------------------------------
# General API
#-----------------------------------------------------------------------------

type AutoType = Literal["auto"]
type PercentType = float

AngleUnits = NotSerialized(Enum(enums.AngleUnits), default="rad", help="""
The units used for the associated angle property.
""")

CoordinateUnits = NotSerialized(Enum(enums.CoordinateUnits), default="data", help="""
The units used for the associated coordinate property.
""")

SpatialUnits = NotSerialized(Enum(enums.SpatialUnits), default="data", help="""
The units used for the associated distance property.
""")

CSSVariable = Regex(r"^--")

CSSClass = Regex(r"^\.")

DataImage = Regex(r"^\data:image")

IconLike = Either(Image, Enum(enums.ToolIcon), CSSVariable, CSSClass, DataImage)

type PixelsType = int
Pixels = NonNegative(Int)

type HAnchorType = enums.AlignType | enums.HAlignType | PercentType
HAnchor = Either(Enum(enums.Align), Enum(enums.HAlign), Percent)

type VAnchorType = enums.AlignType | enums.VAlignType | PercentType
VAnchor = Either(Enum(enums.Align), Enum(enums.VAlign), Percent)

Anchor = (
    Either(
        Enum(enums.Anchor),
        Tuple(HAnchor, VAnchor),
    )
)

type AutoAnchorType = AutoType | enums.AnchorType | tuple[AutoType | HAnchorType, AutoType | VAnchorType]
AutoAnchor = (
    Either(
        Auto,
        Enum(enums.Anchor),
        Tuple(Either(Auto, HAnchor), Either(Auto, VAnchor)),
    )
)

TextAnchor = Either(Anchor, Auto)

class XYType[T](TypedDict):
    x: NotRequired[T]
    y: NotRequired[T]

class LRTBType[T](TypedDict):
    left: NotRequired[T]
    right: NotRequired[T]
    top: NotRequired[T]
    bottom: NotRequired[T]

class CornersType[T](TypedDict):
    top_left: NotRequired[T]
    top_right: NotRequired[T]
    bottom_right: NotRequired[T]
    bottom_left: NotRequired[T]

type BorderRadiusType = (
    PixelsType |
    tuple[PixelsType, PixelsType, PixelsType, PixelsType] |
    CornersType[PixelsType]
)
BorderRadius = (
    Either(
        Pixels,
        Tuple(Pixels, Pixels, Pixels, Pixels),
        Struct(
            top_left=Optional(Pixels),
            top_right=Optional(Pixels),
            bottom_right=Optional(Pixels),
            bottom_left=Optional(Pixels),
        ),
    )
)

type EdgeType = Literal["left", "right", "top", "bottom"]
Edge = Enum("left", "right", "top", "bottom")

type BordersType = (
    Literal["none", "all"] |
    EdgeType |
    Sequence[EdgeType] |
    AbstractSet[EdgeType]
)
Borders = (
    Either(
        Enum("none", "all", "left", "right", "top", "bottom"),
        Seq(Edge),
        Set(Edge),
    )
)

type PaddingType = (
    PixelsType |
    tuple[PixelsType, PixelsType] |
    tuple[PixelsType, PixelsType, PixelsType, PixelsType] |
    XYType[PixelsType] |
    LRTBType[PixelsType]
)
Padding = (
    Either(
        Pixels,
        Tuple(Pixels, Pixels),
        Struct(
            x=Optional(Pixels),
            y=Optional(Pixels),
        ),
        Tuple(Pixels, Pixels, Pixels, Pixels),
        Struct(
            left=Optional(Pixels),
            right=Optional(Pixels),
            top=Optional(Pixels),
            bottom=Optional(Pixels),
        ),
    )
)

GridSpacing = Either(Pixels, Tuple(Pixels, Pixels))

TrackAlign = Enum("start", "center", "end", "auto")

# CSS length, percentage, flex, max-content, min-content, auto, etc.
# See https://developer.mozilla.org/en-US/docs/Web/CSS/grid-template-columns.
TrackSize = String()

TrackSizing = Either(TrackSize, Struct(size=Optional(TrackSize), align=Optional(TrackAlign)))

TracksSizing = Either(TrackSizing, List(TrackSizing), Dict(Int, TrackSizing))

#-----------------------------------------------------------------------------
# Dev API
#-----------------------------------------------------------------------------

#-----------------------------------------------------------------------------
# Private API
#-----------------------------------------------------------------------------

#-----------------------------------------------------------------------------
# Code
#-----------------------------------------------------------------------------
