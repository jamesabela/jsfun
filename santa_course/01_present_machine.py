# Learn more: https://jamesabela.github.io/jsfun/santa_course/01_present_machine.html

import turtle

# YOUR MISSION: edit this section.
def main():
    size = int(input("Present size (20-120): "))
    turtle.bgcolor("midnightblue")
    turtle.pencolor("red")
    turtle.fillcolor("firebrick")
    turtle.penup()
    turtle.goto(-size/2, -size/2)
    turtle.pendown()
    turtle.begin_fill()
    # TODO: Draw four equal sides, turning left or right as needed.
    # Start by moving forward, then turn LEFT 90 degrees each time.
    turtle.end_fill()
    perimeter = 0  # TODO: calculate the perimeter
    ribbon(size)
    print("Perimeter:", perimeter)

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
def ribbon(size):
    box(-size/2+size*0.42, -size/2, size*0.16, size, "gold")
    box(-size/2, -size/2+size*0.55, size, size*0.14, "gold")

main()

#Input
# 40
# 80
# 120
#output
# Perimeter: 160
# Perimeter: 320
# Perimeter: 480
#Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/santa_course/02_christmas_tree.py
