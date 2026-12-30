# Tap tempo

Count the taps in a short interval. Pass the count and the elapsed seconds to `bpm` to get beats per minute.

```blood
test "four beats in two seconds" {
    let tempo = bpm(4, 2)
    assert tempo == 120
}
```

## Sample counts

| Taps | Seconds | Beats per minute |
| ---: | ---: | ---: |
| 8 | 8 | 60 |
| 12 | 8 | 90 |
| 16 | 8 | 120 |

A zero-length interval returns `0`.
