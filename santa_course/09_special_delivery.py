# Learn more: https://jamesabela.github.io/jsfun/santa_course/09_special_delivery.html

import turtle

# YOUR MISSION: edit this section.
def main():
    names = ["A", "B", "C", "D", "E"]
    houses = [(1,0), (4,1), (0,3), (3,3), (4,4)]
    delivered = [False, False, False, False, False]
    orders = input("House letters A-E: ").upper()[:40]
    score = 0
    count = 0
    draw_map(houses, [])
    for letter in orders:
        # TODO: search names and deliver only once per house
        pass
    print("Delivered:", count)
    print("Score:", score)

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
def house(x, y):
    box(x-19, y-15, 38, 30, "firebrick")
    polygon([(x-24,y+15),(x,y+34),(x+24,y+15)], "white")
    box(x-5, y-15, 10, 15, "gold")
def point(col, row):
    return -140 + col*70, -140 + row*70

def line(x1, y1, x2, y2, colour, width):
    turtle.penup()
    turtle.goto(x1, y1)
    turtle.pencolor(colour)
    turtle.pensize(width)
    turtle.pendown()
    turtle.goto(x2, y2)
    turtle.penup()

def draw_map(houses, storms):
    turtle.bgcolor("midnightblue")
    for i in range(6):
        p = -175 + 70*i
        line(p, -175, p, 175, "slateblue", 1)
        line(-175, p, 175, p, "slateblue", 1)
    for col, row in houses:
        x, y = point(col, row)
        house(x, y-5)
    for col, row in storms:
        x, y = point(col, row)
        line(x-15, y, x+15, y, "cyan", 3)
        line(x, y-15, x, y+15, "cyan", 3)
        line(x-10, y-10, x+10, y+10, "cyan", 3)
        line(x-10, y+10, x+10, y-10, "cyan", 3)
    x, y = point(0, 0)
    box(x-10, y-10, 20, 20, "seagreen")

def trail(old_col, old_row, col, row):
    x1, y1 = point(old_col, old_row)
    x2, y2 = point(col, row)
    line(x1, y1, x2, y2, "gold", 3)

def delivered_mark(col, row):
    x, y = point(col, row)
    present(x+8, y-25, 16, "seagreen")

def sleigh(col, row):
    x, y = point(col, row)
    polygon([(x-17,y-5),(x+14,y-5),(x+22,y+9),
             (x+12,y+9),(x+7,y+2),(x-17,y+2)], "red")
    line(x-20,y-10,x+20,y-10,"gold",3)
    turtle.penup()
    turtle.goto(x,y)

main()

#Input
# ABBA
# edcba
# Z
# AAZC
#output
# Delivered: 2, Score: 200
# Delivered: 5, Score: 500
# Delivered: 0, Score: 0
# Delivered: 2, Score: 200
#Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/santa_course/10_save_christmas.py
