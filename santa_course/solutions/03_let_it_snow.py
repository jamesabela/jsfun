import turtle
import random

# YOUR MISSION: edit this section.
def main():
    flakes = int(input("Snowflakes (1-25): "))
    turtle.bgcolor("midnightblue")
    box(-180, -180, 360, 65, "white")
    count = 0
    for i in range(flakes):
        x = random.randint(-170, 170)
        y = random.randint(-90, 170)
        snowflake(x, y)
        count = count + 1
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
