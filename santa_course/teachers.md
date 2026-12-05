# Teacher guide - Santa's Coding Adventure

See `teachers.html` for a visual guide and clickable pathways.

## Teaching pathways

### First-time coders (45-60 min)

Missions: 1 → 2 → 3 → 5

Focus on sequence, loops and selection. Demonstrate mission 1 before students edit. Use mission 4 only for pupils ready for procedures. Finish with a gallery of drawings.

### iGCSE algorithm practice (90-120 min)

Missions: 5 → 6 → 7 → 8 → 9 → 10

Start with selection and list processing, then build towards the final project. Supply the graphics toolkit unchanged. Break the final mission into movement and delivery.

### Christmas lesson / club (45-60 min)

Missions: 7 → 9 → 10

Use the completed solution for mission 8 as a worked example of fuel logic. Pair students for the final project; if time is short, use the completed final game and compete on routes.

### Full course (3-4 lessons of 50 min)

Missions: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10

Lesson 1: missions 1-3. Lesson 2: 4-6. Lesson 3: 7-9 (continue if needed). Lesson 4: final project, competition and reflection. Adjust timings for prior experience.

## Final game

Winning route: `EDWNNNDNEEEEDSWDESSD`. Score 500, fuel 25.

Test outputs are checked by substring matching; visually assess the Turtle pictures. Use PRIMM: predict the starter result, run it, investigate the variables, modify the TODOs and make a personalised version.

## Mission answers

### 1. The Present Machine

Goal: Sequence, variables, arithmetic.

Ask pupils to predict where the first line starts and why a left turn is needed from the bottom-left corner. Check the square visually; the automated tests only test the perimeter.

```python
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
    turtle.forward(size)
    turtle.left(90)
    turtle.forward(size)
    turtle.left(90)
    turtle.forward(size)
    turtle.left(90)
    turtle.forward(size)
    turtle.left(90)
    turtle.end_fill()
    perimeter = size * 4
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
```

### 2. Decorate the North Pole

Goal: For loops, arithmetic.

Trace width, y and count after each iteration. Explain why the branch code is supplied rather than repeated.

```python
import turtle

# YOUR MISSION: edit this section.
def main():
    layers = int(input("Layers (2-5): "))
    turtle.bgcolor("midnightblue")
    box(-12, -145, 24, 35, "sienna")
    width = 180
    y = -110
    count = 0
    for i in range(layers):
        branch(width, y)
        width = width - 25
        y = y + 35
        count = count + 1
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
```

### 3. Let It Snow

Goal: Random numbers, for loops.

Compare two runs with the same input. Discuss why the positions change while the number of flakes stays the same.

```python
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
```

### 4. Build Christmas Village

Goal: Procedures, parameters, for loops.

Model the first house. Use the same coordinates in the roof, wall and door; a single call should move the whole house.

```python
import turtle

# YOUR MISSION: edit this section.
def main():
    def draw_house(x, y):
        box(x-19, y-15, 38, 30, "firebrick")
        polygon([(x-24,y+15),(x,y+34),(x+24,y+15)], "white")
        box(x-5, y-15, 10, 15, "gold")

    houses = int(input("Houses (1-5): "))
    turtle.bgcolor("midnightblue")
    box(-180, -65, 360, 10, "white")
    x = -140
    count = 0
    for i in range(houses):
        draw_house(x, -40)
        x = x + 70
        count = count + 1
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
```

### 5. The Elf Sorting Office

Goal: Selection, strings, validation.

Ask pupils to test BOOK as well as book and an unknown gift. Explain why lower() is useful.

```python
import turtle

# YOUR MISSION: edit this section.
def main():
    gift = input("Gift (toy/book/game): ").lower()
    turtle.bgcolor("midnightblue")
    if gift == "toy":
        colour = "red"
    elif gift == "book":
        colour = "royalblue"
    elif gift == "game":
        colour = "seagreen"
    else:
        colour = "unknown"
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
```

### 6. Load Santa’s Sleigh

Goal: Lists, counting, totalling, selection.

Trace the weights for a limit of 10: 4 fits, 7 does not, 3 fits, 6 and 5 do not. This is a simple greedy loading rule, not an optimal packing algorithm.

```python
import turtle

# YOUR MISSION: edit this section.
def main():
    weights = [4, 7, 3, 6, 5]
    limit = int(input("Weight limit (kg): "))
    turtle.bgcolor("midnightblue")
    draw_sleigh()
    total = 0
    count = 0
    for weight in weights:
        if total + weight <= limit:
            total = total + weight
            load_gift(count)
            count = count + 1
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
```

### 7. Santa’s Flight School

Goal: Coordinates, selection, string iteration.

Draw axes on the board. Compare row with y and column with x. Test an off-grid move and lower-case input.

```python
import turtle

# YOUR MISSION: edit this section.
def main():
    route = input("Flight plan (N/E/S/W): ").upper()
    col = 0
    row = 0
    draw_map([], [])
    for command in route[:40]:
        new_col, new_row = move(col, row, command)
        if command in "NESW" and 0 <= new_col <= 4 and 0 <= new_row <= 4:
            trail(col, row, new_col, new_row)
            col = new_col
            row = new_row
    sleigh(col, row)
    print("Position:", col, row)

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
def move(col, row, command):
    if command == "N":
        row = row + 1
    elif command == "S":
        row = row - 1
    elif command == "E":
        col = col + 1
    elif command == "W":
        col = col - 1
    return col, row

main()
```

### 8. Avoid the Snowstorm

Goal: While loops, Boolean conditions, fuel.

Trace EENEEE: the first two moves cost 5 each, the storm costs 15, and the next move spends the final 5. Stop immediately.

```python
import turtle

# YOUR MISSION: edit this section.
def main():
    route = input("Flight plan (N/E/S/W): ").upper()[:40]
    storms = [(2, 1), (2, 3)]
    col = 0
    row = 0
    fuel = 30
    index = 0
    draw_map([], storms)
    while index < len(route) and fuel > 0:
        command = route[index]
        new_col, new_row = move(col, row, command)
        if command in "NESW" and 0 <= new_col <= 4 and 0 <= new_row <= 4:
            if (new_col, new_row) in storms:
                fuel = fuel - 15
            else:
                fuel = fuel - 5
            if fuel < 0:
                fuel = 0
            trail(col, row, new_col, new_row)
            col = new_col
            row = new_row
        index = index + 1
    sleigh(col, row)
    print("Fuel:", fuel)
    print("Position:", col, row)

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
def move(col, row, command):
    if command == "N":
        row = row + 1
    elif command == "S":
        row = row - 1
    elif command == "E":
        col = col + 1
    elif command == "W":
        col = col - 1
    return col, row

main()
```

### 9. Special Delivery

Goal: Linear search, lists, Boolean flags.

Use a trace table for ABBA. The Boolean flag prevents duplicate credit. The tuples are supplied coordinate pairs; students only need indexing and comparison.

```python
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
        for i in range(len(names)):
            if names[i] == letter and not delivered[i]:
                delivered[i] = True
                count = count + 1
                score = score + 100
                col, row = houses[i]
                delivered_mark(col, row)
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
```

### 10. Save Christmas!

Goal: Final project: loops, selection, lists, search.

Test delivery at an empty square, a duplicate delivery, a storm, an off-grid move, a winning route and running out of fuel. All graphics helpers are supplied. Score alone is not enough: fuel and position must be correct.

```python
import turtle

# YOUR MISSION: edit this section.
def main():
    route = input("Flight plan (N/E/S/W/D): ").upper()[:40]
    houses = [(1,0), (4,1), (0,3), (3,3), (4,4)]
    storms = [(2,1), (2,3)]
    delivered = [False, False, False, False, False]
    col = 0
    row = 0
    fuel = 100
    count = 0
    score = 0
    index = 0
    draw_map(houses, storms)
    while index < len(route) and fuel > 0 and count < len(houses):
        command = route[index]
        if command == "D":
            for i in range(len(houses)):
                if houses[i] == (col, row) and not delivered[i]:
                    delivered[i] = True
                    count = count + 1
                    score = score + 100
                    delivered_mark(col, row)
        elif command in "NESW":
            new_col, new_row = move(col, row, command)
            if 0 <= new_col <= 4 and 0 <= new_row <= 4:
                if (new_col, new_row) in storms:
                    fuel = fuel - 15
                else:
                    fuel = fuel - 5
                if fuel < 0:
                    fuel = 0
                trail(col, row, new_col, new_row)
                col = new_col
                row = new_row
        index = index + 1
    sleigh(col, row)
    print("Delivered:", count)
    print("Score:", score)
    print("Fuel:", fuel)
    print("Position:", col, row)
    if count == len(houses):
        print("Christmas saved!")
    else:
        print("Mission incomplete")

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
def move(col, row, command):
    if command == "N":
        row = row + 1
    elif command == "S":
        row = row - 1
    elif command == "E":
        col = col + 1
    elif command == "W":
        col = col - 1
    return col, row

main()
```

