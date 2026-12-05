# Learn more: https://jamesabela.github.io/jsfun/santa_course/06_load_sleigh.html

import turtle

# YOUR MISSION: edit this section.
def main():
    weights = [4, 7, 3, 6, 5]
    limit = int(input("Weight limit (kg): "))
    turtle.bgcolor("midnightblue")
    draw_sleigh()
    total = 0
    count = 0
    # TODO: loop through the weights and load only gifts that fit
    print("Loaded:", count)
    print("Weight:", total)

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
def draw_sleigh():
    polygon([(-145,-60),(125,-60),(160,5),(132,5),(105,-20),(-145,-20)], "firebrick")
    box(-155, -75, 310, 6, "gold")

def load_gift(index):
    colours = ["red", "royalblue", "seagreen", "purple", "orange"]
    present(-140+index*50, -20, 45, colours[index])

main()

#Input
# 0
# 10
# 14
# 25
#output
# Loaded: 0, Weight: 0
# Loaded: 2, Weight: 7
# Loaded: 3, Weight: 14
# Loaded: 5, Weight: 25
#Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/santa_course/07_flight_school.py
