# Learn more: https://jamesabela.github.io/jsfun/santa_course/03_let_it_snow.html

import turtle
import random

# YOUR MISSION: edit this section.
def main():
    flakes = int(input("Snowflakes (1-25): "))
    turtle.bgcolor("midnightblue")
    box(-180, -180, 360, 65, "white")
    count = 0
    # TODO: generate and draw a random snowflake for each repetition
    snowflake(0, 0)
    print("Snowflakes:", count)

# --- GRAPHICS TOOLKIT: supplied code; no changes needed ---
def polygon(points, colour):
    turtle.penup()
    turtle.goto(points[0][0], points[0][1])
    turtle.pencolor(colour)
    turtle.fillcolor(colour)
    turtle.pendown()
    turtle.begin_fill()
    for x, y in points:
        turtle.goto(x, y)
    turtle.goto(points[0][0], points[0][1])
    turtle.end_fill()
    turtle.penup()

def box(x, y, w, h, colour):
    polygon([(x,y), (x+w,y), (x+w,y+h), (x,y+h)], colour)

def present(x, y, size, colour):
    box(x, y, size, size, colour)
    box(x+size*0.42, y, size*0.16, size, "gold")
    box(x, y+size*0.55, size, size*0.14, "gold")
def snowflake(x, y):
    box(x-2, y-2, 4, 4, "white")

main()

#Input
# 1
# 12
# 25
#output
# Snowflakes: 1
# Snowflakes: 12
# Snowflakes: 25
#Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/santa_course/04_christmas_village.py
