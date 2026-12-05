# Learn more: https://jamesabela.github.io/jsfun/santa_course/04_christmas_village.html

import turtle

# YOUR MISSION: edit this section.
def main():
    def draw_house(x, y):
        # TODO: draw a wall, roof and door using x and y
        pass

    houses = int(input("Houses (1-5): "))
    turtle.bgcolor("midnightblue")
    box(-180, -65, 360, 10, "white")
    x = -140
    count = 0
    # TODO: draw houses in a loop and update x and count
    print("Houses:", count)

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

main()

#Input
# 1
# 3
# 5
#output
# Houses: 1
# Houses: 3
# Houses: 5
#Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/santa_course/05_sorting_office.py
