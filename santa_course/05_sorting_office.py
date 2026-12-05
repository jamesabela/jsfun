# Learn more: https://jamesabela.github.io/jsfun/santa_course/05_sorting_office.html

import turtle

# YOUR MISSION: edit this section.
def main():
    gift = input("Gift (toy/book/game): ").lower()
    turtle.bgcolor("midnightblue")
    colour = "unknown"
    # TODO: choose a colour using if, elif and else
    if colour == "unknown":
        print("Unknown gift")
    else:
        present(-50, -50, 100, colour)
        print("Colour:", colour)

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
# toy
# BOOK
# game
# sock
#output
# Colour: red
# Colour: royalblue
# Colour: seagreen
# Unknown gift
#Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/santa_course/06_load_sleigh.py
