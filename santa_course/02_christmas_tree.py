# Learn more: https://jamesabela.github.io/jsfun/santa_course/02_christmas_tree.html

import turtle

# YOUR MISSION: edit this section.
def main():
    layers = int(input("Layers (2-5): "))
    turtle.bgcolor("midnightblue")
    box(-12, -145, 24, 35, "sienna")
    width = 180
    y = -110
    count = 0
    # TODO: repeat for each layer
    branch(width, y)
    # TODO: update width, y and count inside the loop
    print("Layers:", count)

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
def branch(width, y):
    polygon([(-width/2,y),(width/2,y),(0,y+65)], "seagreen")
    box(-3, y+25, 6, 6, "gold")

main()

#Input
# 2
# 4
# 5
#output
# Layers: 2
# Layers: 4
# Layers: 5
#Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/santa_course/03_let_it_snow.py
